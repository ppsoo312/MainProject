/**
 * 서버 API 공통 호출 함수 (POST + JSON)
 * @param url          호출할 주소 (예: "/main/selectButton")
 * @param params       보낼 데이터 객체 (없으면 {})
 * @param successFunc  성공 시 실행할 함수 (응답 데이터를 인자로 받음)
 * @param errorFunc    실패 시 실행할 함수 (없으면 공통 알림)
 * @param async        비동기 여부 (기본 true)
 */
function ajaxRequest(url, params, successFunc, errorFunc, async) {
    if (async === undefined || async === null) {
        async = true;
    }
    if (params === undefined || params === null) {
        params = {};
    }

    $.ajax({
        url: url,
        type: "post",
        contentType: "application/json; charset=UTF-8",
        dataType: "json",
        cache: false,
        async: async,
        data: JSON.stringify(params),
        success: function (res) {
            if (successFunc) {
                successFunc(res);
            }
        },
        error: function (e) {
            // 401: 로그인 안 됨(세션 만료 등). 탭 iframe 안에서 불려도 전체 화면을 로그인으로 바꿉니다.
            if (e.status === 401) {
                alert("로그인이 필요합니다.");
                top.location.href = "/html/login.html";
                return;
            }
            if (errorFunc) {
                errorFunc(e);
            } else {
                alert("요청 처리 중 오류가 발생했습니다. (HTTP " + e.status + ")");
            }
        }
    });
}

/**
 * 고유 ID(UUID) 생성. 모바일 기록의 id로 쓰고, 서버는 이 값으로 중복 저장을 막습니다.
 * crypto.randomUUID는 HTTPS나 localhost에서만 있어서, 없을 때를 대비한 대체 방식도 둡니다.
 */
function createUuid() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
        return window.crypto.randomUUID();
    }
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
        var r = Math.random() * 16 | 0;
        var v = (c === "x") ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

/**
 * 서버에서 받은 데이터를 화면 입력칸에 한 번에 채움
 * data의 key와 같은 name 속성을 가진 입력칸(input, select, textarea)에 값을 넣습니다.
 * name이 없는 칸이나, 화면에 없는 key는 건너뜁니다.
 * @param data     채울 값 객체 (예: {userName: "관리자", notiYn: "Y"})
 * @param $target  찾을 범위 (없으면 화면 전체). 예: $("#userForm")
 */
function setFormData(data, $target) {
    if (!data) {
        return;
    }
    var $scope = $target || $(document);

    for (var key in data) {
        var value = data[key];
        if (value !== null && typeof value === "object") {
            continue;   // 객체/배열은 건너뜀
        }
        $scope.find("[name='" + key + "']").each(function () {
            setFieldValue($(this), value);
        });
    }
}

/** 입력칸 하나에 값 넣기 (radio/checkbox는 체크, select는 값이 없으면 첫 번째 선택) */
function setFieldValue($el, value) {
    var tag = $el.prop("tagName");
    var type = ($el.attr("type") || "").toLowerCase();
    var v = (value === null || value === undefined) ? "" : String(value);

    if (tag === "INPUT" && (type === "radio" || type === "checkbox")) {
        $el.prop("checked", $el.val() === v);
    } else if (tag === "SELECT") {
        $el.val(v);
        if ($el.val() === null) {
            $el.prop("selectedIndex", 0);   // 맞는 값이 없으면 첫 번째 항목
        }
    } else if (tag === "INPUT" || tag === "TEXTAREA") {
        $el.val(v);
    } else {
        $el.text(v);   // span, div, h2 등 글자만 보여 주는 요소
    }
}

/**
 * 화면 입력칸 값을 한 번에 모아 객체로 돌려줌 (저장할 때 params로 사용)
 * name 속성을 key로, 입력값을 value로 담습니다.
 * - 앞뒤 공백은 지우고, 값이 비어 있는 칸은 담지 않습니다. (서버에서는 null로 받음)
 * - radio/checkbox는 체크된 것만 담습니다.
 * @param $target  찾을 범위 (없으면 화면 전체). 예: $("#userForm")
 */
function getFormData($target) {
    var $scope = $target || $(document);
    var params = {};

    $scope.find("input[name], select[name], textarea[name]").each(function () {
        var $el = $(this);
        var type = ($el.attr("type") || "").toLowerCase();

        if ((type === "radio" || type === "checkbox") && !$el.prop("checked")) {
            return;
        }
        var v = $el.val();
        v = (v === null || v === undefined) ? "" : String(v).trim();
        if (v !== "") {
            params[$el.attr("name")] = v;
        }
    });
    return params;
}

function nullCheck(str) {
    //if(str == null || str == "undefined")	return "";
    //2016.01.14 blue 수정
    if(str === null || str === undefined || str === "null" || str === "undefined") return "";
    else return str;
}

/******************** 로그인 사용자 전역변수 ********************/
/*
 * common.js를 불러온 모든 화면에서 바로 쓸 수 있는 로그인 사용자 정보.
 * 화면(탭 iframe)이 열릴 때마다 서버 세션에서 한 번 받아 채웁니다. (동기 호출이라 아래 화면 JS보다 먼저 채워짐)
 * 주의: 화면 표시용입니다. 서버는 저장/조회할 때 이 값이 아니라 세션의 아이디를 씁니다.
 */
var userId = "";
var userName = "";
var userType = "";

loadSessionUser();

function loadSessionUser() {
    var path = location.pathname;
    if (path === "/html/login.html" || path.indexOf("/html/mobile/") === 0) {
        return;   // 로그인 화면, 모바일 화면은 건너뜀
    }
    ajaxRequest("/login/selectLoginInfo", {}, function (res) {
        if (res.user) {
            userId = res.user.userId || "";
            userName = res.user.userName || "";
            userType = res.user.userType || "";
        }
    }, null, false);
}
