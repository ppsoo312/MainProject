console.log("PC main.js 연결됨");

var TAB_MAX_COUNT = 10;   // 동시에 열 수 있는 탭 최대 개수 (홈 포함)

/**************** PAGE 로드시 값 세팅 *****************/

// 홈 탭 (닫기 버튼 없음)
openTab("HOME", "홈", "/html/home.html", false, "#1e1f22");

// 메뉴 불러오기
loadMainMenu();

// 로그인 사용자 표시
loadLoginInfo();

// 사람 아이콘: 회원정보 펼치기/접기
$("#btnUser").on("click", function (e) {
    e.stopPropagation();
    $("#userPopup").toggleClass("open");
    $(this).toggleClass("on", $("#userPopup").hasClass("open"));
});
// 회원정보 안쪽을 누를 때는 닫지 않고, 바깥을 누르면 닫음
$("#userPopup").on("click", function (e) {
    e.stopPropagation();
});
$(document).on("click", closeUserPopup);

function closeUserPopup() {
    $("#userPopup").removeClass("open");
    $("#btnUser").removeClass("on");
}

// 로그아웃
$("#btnLogout").on("click", function () {
    ajaxRequest("/login/actionLogout", {}, function () {
        location.href = "/html/login.html";
    });
});

// 경계선 끌어서 크기 바꾸기
// 아래 패널(9): 위쪽 경계선을 위로 끌면 커짐. 위쪽 화면이 최소 120px은 남게
bindResizer("#ide_resizer", "y", "#ide_bottom", -1, 0, function () {
    return $("#ide_middle").height() - 120;
});
// 소개(5): 위쪽 경계선을 위로 끌면 커짐. 메뉴 트리가 최소 80px은 남게
bindResizer("#desc_resizer", "y", "#side_desc", -1, 0, function () {
    return $("#ide_side").height() - $("#side_head").outerHeight() - $("#side_tools").outerHeight() - 80;
});
// 메뉴(4)와 탭(6) 사이: 오른쪽으로 끌면 메뉴가 넓어짐. 탭 화면이 최소 300px은 남게
bindResizer("#side_resizer", "x", "#ide_side", 1, 160, function () {
    return $("#ide_upper").width() - 300;
});

/**
 * 경계선(handle)을 잡고 끌면 target의 높이(axis "y") 또는 폭(axis "x")을 바꿉니다.
 * dir: 마우스가 움직인 방향과 크기 변화 방향 (1 = 같음, -1 = 반대)
 * min, getMax(): 크기의 최소값과 최대값(끌기 시작할 때 계산)
 */
function bindResizer(handle, axis, target, dir, min, getMax) {
    $(handle).on("mousedown", function (e) {
        e.preventDefault();
        var isX = axis === "x";
        var start = isX ? e.clientX : e.clientY;
        var startSize = isX ? $(target).outerWidth() : $(target).outerHeight();
        var max = getMax();

        $("body").addClass(isX ? "resizing resizing_x" : "resizing");
        $(document)
            .on("mousemove.ide", function (ev) {
                var cur = isX ? ev.clientX : ev.clientY;
                var size = startSize + (cur - start) * dir;
                size = Math.max(min, Math.min(max, size));
                $(target).css(isX ? "width" : "height", size + "px");
            })
            .on("mouseup.ide", function () {
                $("body").removeClass("resizing resizing_x");
                $(document).off(".ide");
            });
    });
}

/* =========================
 * 로그인 정보
 * ========================= */
function loadLoginInfo() {
    ajaxRequest("/login/selectLoginInfo", {}, function (res) {
        if (res.user) {
            $("#userInfo").text(res.user.userName + " (" + res.user.userId + ")");
            $("#popupName").text(res.user.userName);
            $("#popupId").text(res.user.userId);
            $("#popupType").text(res.user.userType || "-");
        }
    });
}

/* =========================
 * 메뉴
 * ========================= */

var selectedMainId = null;   // 지금 선택된 대메뉴

// 왼쪽 막대의 대메뉴 아이콘 (지금은 모두 같은 아이콘. 대메뉴별로 다르게 하려면 메뉴 데이터에 아이콘 항목을 추가)
var MENU_ICON = "<svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'>"
    + "<path d='M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'></path></svg>";

// 메뉴 패널 숨기기 버튼 (패널 머리줄의 −)
$("#side_hide").on("click", closeSide);

function closeSide() {
    $("#ide_side").addClass("closed");
    $("#ide_leftbar .bar_btn").removeClass("active");
}

/** 1레벨(대메뉴) 조회 후 왼쪽 막대에 버튼으로 그리고, 첫 번째 대메뉴를 엽니다. */
function loadMainMenu() {
    ajaxRequest("/main/menu/selectMenuList", { menuLevel: 1 }, function (res) {
        var list = res.data || [];
        $("#ide_leftbar").empty();

        list.forEach(function (m) {
            $("<div class='bar_btn'>")
                .html(MENU_ICON)
                .attr("title", m.menuName)
                .attr("data-menu-id", m.menuId)
                .on("click", function () {
                    selectMainMenu(m);
                })
                .appendTo("#ide_leftbar");
        });

        if (list.length > 0) {
            selectMainMenu(list[0]);
        }
    });
}

/** 대메뉴 선택: 이미 열려 있는 대메뉴를 다시 누르면 메뉴 패널을 닫습니다. */
function selectMainMenu(m) {
    var isOpen = !$("#ide_side").hasClass("closed");

    if (selectedMainId === m.menuId && isOpen) {
        closeSide();
        return;
    }

    selectedMainId = m.menuId;
    $("#ide_side").removeClass("closed");
    $("#ide_leftbar .bar_btn").removeClass("active");
    $("#ide_leftbar .bar_btn[data-menu-id='" + m.menuId + "']").addClass("active");
    $("#side_title").text(m.menuName);
    showDesc(m.menuName, m.menuDesc);

    ajaxRequest("/main/menu/selectMenuList", { menuId: m.menuId }, function (res) {
        $("#l_menu_list").empty().append(makeTree(res.data || []));

        // 이미 열려 있는 화면이 있으면 그 메뉴를 선택 색으로 표시
        var cur = $("#tab_list .tab.active").attr("data-menu-id");
        $("#l_menu_list .menu-link[data-menu-id='" + cur + "']").addClass("sel");
    });
}

/** 왼쪽 아래 소개 영역에 메뉴 이름과 소개 글을 표시합니다. */
function showDesc(name, desc) {
    $("#side_desc_title").text(name || "");
    $("#side_desc_text").text(desc || "");
    $("#side_desc, #desc_resizer").toggle(!!(name || desc));
}

/**
 * 메뉴 트리 만들기
 * - 화면 주소(linkUrl)가 있으면 누르면 탭으로 여는 메뉴
 * - 없으면 하위 메뉴를 접고 펼치는 그룹
 */
function makeTree(items, depth) {
    depth = depth || 0;   // 들여쓰기 단계 (CSS의 --d 값)
    var $ul = $("<ul>");

    items.forEach(function (m) {
        var $li = $("<li>");

        if (m.linkUrl) {
            // 화면 메뉴: 파일 아이콘 + 이름. 열려 있는 탭의 메뉴는 선택 색(sel)으로 표시
            $("<div class='menu-row menu-link'>")
                .attr("data-menu-id", m.menuId)
                .css("--d", depth)
                .append("<span class='arrow_space'></span><span class='ico ico_file'></span>")
                .append($("<span>").text(m.menuName))
                .on("click", function () {
                    openTab(m.menuId, m.menuName, m.linkUrl, true, m.bgColor);
                    showDesc(m.menuName, m.menuDesc);
                })
                .appendTo($li);
        } else {
            // 그룹: 접고 펼치는 화살표 + 폴더 아이콘 + 이름
            $("<div class='menu-row menu-group'>")
                .css("--d", depth)
                .append("<span class='arrow'></span><span class='ico ico_folder'></span>")
                .append($("<span>").text(m.menuName))
                .on("click", function () {
                    $(this).toggleClass("collapsed");
                })
                .appendTo($li);
        }

        if (m.items && m.items.length > 0) {
            $li.append(makeTree(m.items, depth + 1));
        }
        $ul.append($li);
    });

    return $ul;
}

/* =========================
 * 탭 (g1express의 cfn_makeTab 역할)
 * ========================= */

/**
 * 탭 열기: 이미 열려 있으면 그 탭으로 이동, 없으면 새 탭 + iframe 추가
 * bgColor: 화면이 도착하기 전에 iframe에 미리 칠해 둘 바탕색 (없으면 흰색)
 */
function openTab(menuId, title, url, closable, bgColor) {
    if ($("#tab_list .tab[data-menu-id='" + menuId + "']").length > 0) {
        selectTab(menuId);
        return;
    }

    if ($("#tab_list .tab").length >= TAB_MAX_COUNT) {
        alert("탭은 최대 " + TAB_MAX_COUNT + "개까지 열 수 있습니다. 다른 탭을 닫고 다시 열어 주세요.");
        return;
    }

    var $tab = $("<div class='tab'>")
        .attr("data-menu-id", menuId)
        .append("<span class='ico'></span>")
        .append($("<span>").text(title))
        .on("click", function () {
            selectTab(menuId);
        });

    if (closable) {
        $("<span class='close' title='닫기'>×</span>")
            .on("click", function (e) {
                e.stopPropagation();   // 탭 선택 클릭으로 번지지 않게
                closeTab(menuId);
            })
            .appendTo($tab);
    }

    $("#tab_list").append($tab);

    $("<iframe>")
        .attr("data-menu-id", menuId)
        .css("background", bgColor || "#fff")   /* 페이지가 오기 전에도 이 색으로 보임 */
        .attr("src", url)
        .appendTo("#tab_content");

    selectTab(menuId);
}

/** 탭 선택: 해당 탭과 iframe만 보이게 */
function selectTab(menuId) {
    $("#tab_list .tab").removeClass("active");
    $("#tab_content iframe").removeClass("active");
    $("#tab_list .tab[data-menu-id='" + menuId + "']").addClass("active");
    $("#tab_content iframe[data-menu-id='" + menuId + "']").addClass("active");

    // 왼쪽 메뉴 트리에서도 지금 보이는 화면의 메뉴를 선택 색으로 표시
    $("#l_menu_list .menu-link").removeClass("sel");
    $("#l_menu_list .menu-link[data-menu-id='" + menuId + "']").addClass("sel");
}

/** 탭 닫기: 닫은 탭이 선택돼 있었으면 마지막 탭을 선택 */
function closeTab(menuId) {
    var $tab = $("#tab_list .tab[data-menu-id='" + menuId + "']");
    var wasActive = $tab.hasClass("active");

    $tab.remove();
    $("#tab_content iframe[data-menu-id='" + menuId + "']").remove();

    if (wasActive) {
        var lastId = $("#tab_list .tab").last().attr("data-menu-id");
        if (lastId) {
            selectTab(lastId);
        }
    }
}
