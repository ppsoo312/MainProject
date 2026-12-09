console.log("PC main.js 연결됨");

var TAB_MAX_COUNT = 10;   // 동시에 열 수 있는 탭 최대 개수 (홈 포함)

/**************** PAGE 로드시 값 세팅 *****************/

// 홈 탭 (닫기 버튼 없음)
openTab("HOME", "홈", "/html/home.html", false, "#1c1c1f");

// 메뉴 불러오기
loadMainMenu();

// 로그인 사용자 표시
loadLoginInfo();

// ☰ 버튼: 왼쪽 메뉴 열기/닫기
$("#menuBtn").on("click", function () {
    $("#left_pane").toggleClass("closed");
});

// 로그아웃
$("#btnLogout").on("click", function () {
    ajaxRequest("/login/actionLogout", {}, function () {
        location.href = "/html/login.html";
    });
});

/* =========================
 * 로그인 정보
 * ========================= */
function loadLoginInfo() {
    ajaxRequest("/login/selectLoginInfo", {}, function (res) {
        if (res.user) {
            $("#userInfo").text(res.user.userName + " (" + res.user.userId + ")");
            $("#l_menu_user").text(res.user.userName);
        }
    });
}

/* =========================
 * 메뉴
 * ========================= */

/** 1레벨(대메뉴) 조회 후 첫 번째 대메뉴의 하위 메뉴를 엽니다. */
function loadMainMenu() {
    ajaxRequest("/main/menu/selectMenuList", { menuLevel: 1 }, function (res) {
        var list = res.data || [];
        var $ul = $("<ul>");

        list.forEach(function (m) {
            $("<li>")
                .text(m.menuName)
                .attr("data-menu-id", m.menuId)
                .on("click", function () {
                    loadSubMenu(m.menuId, m.menuName);
                })
                .appendTo($ul);
        });

        $("#l_menu").empty().append($ul);

        // 1레벨이 하나뿐이면 선택할 필요가 없어서 목록을 숨깁니다. (아래 선택 제목과 중복 방지)
        $("#l_menu").toggle(list.length > 1);

        if (list.length > 0) {
            loadSubMenu(list[0].menuId, list[0].menuName);
        }
    });
}

/** 선택한 대메뉴 아래 2, 3레벨 메뉴 트리를 조회해서 그립니다. */
function loadSubMenu(menuId, menuName) {
    $("#l_menu li").removeClass("active");
    $("#l_menu li[data-menu-id='" + menuId + "']").addClass("active");
    $("#l_menu_selected").text(menuName);

    ajaxRequest("/main/menu/selectMenuList", { menuId: menuId }, function (res) {
        $("#l_menu_list").empty().append(makeTree(res.data || []));
    });
}

/**
 * 메뉴 트리 만들기
 * - 화면 주소(linkUrl)가 있으면 누르면 탭으로 여는 메뉴
 * - 없으면 하위 메뉴를 접고 펼치는 그룹
 */
function makeTree(items) {
    var $ul = $("<ul>");

    items.forEach(function (m) {
        var $li = $("<li>");

        if (m.linkUrl) {
            $("<div class='menu-link'>")
                .text(m.menuName)
                .on("click", function () {
                    openTab(m.menuId, m.menuName, m.linkUrl, true, m.bgColor);
                })
                .appendTo($li);
        } else {
            $("<div class='menu-group'>")
                .text(m.menuName)
                .on("click", function () {
                    $(this).toggleClass("collapsed");
                })
                .appendTo($li);
        }

        if (m.items && m.items.length > 0) {
            $li.append(makeTree(m.items));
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
