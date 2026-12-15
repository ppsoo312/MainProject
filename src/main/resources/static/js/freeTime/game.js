/**************** PAGE 로드시 값 세팅 *****************/
selectYearList();

// 연도를 바꾸면 그 연도 정보를 서버에서 다시 조회
$("#yearDate").on("change", function () {
    selectUserInfo();
});

/** 연도 목록 조회 → 드롭다운 채우기 → 첫 번째(최신) 연도로 정보 조회 */
function selectYearList() {
    var params = {};
    params["userId"] = userId;

    ajaxRequest("/main/game/selectGameYearList", params, function (res) {
        var list = res.data || [];
        var $select = $("#yearDate").empty();

        list.forEach(function (row) {
            $("<option>").val(row.yearDate).text(row.yearDate).appendTo($select);
        });

        // 아직 게임 기록이 없으면 올해를 넣어 둠 (기본 정보는 TB_CARD_GAME_USER에서 보여 줌, 승/패는 0)
        if (list.length === 0) {
            var thisYear = String(new Date().getFullYear());
            $("<option>").val(thisYear).text(thisYear).appendTo($select);
        }
        selectUserInfo();      // 목록을 받은 뒤에 조회해야 선택된 연도가 있음
    });
}

/** 드롭다운에서 고른 연도의 게임 유저 정보 조회 */
function selectUserInfo() {
    var params = {};
    params["userId"] = userId;
    params["yearDate"] = $("#yearDate").val();

    ajaxRequest("/main/game/selectGameUserInfo", params, function (res) {
        var data = res.data;
        if (!data) {
            clearUserInfo();
            return;
        }
        
        setFormData(data);   // name이 같은 곳(닉네임, 승, 패 등)에 한 번에 채움
        $("#tear").text(getTear(data.userScore || 0));   // 티어는 서버 값이 아니라 점수로 계산하는 값
        $("#winRate").text(getWinRate(data.userWin, data.userLoser));   // 승률도 승/패로 계산하는 값
    });
}

/** 정보가 없을 때 화면 비우기 */
function clearUserInfo() {
    $("#nickName").text("");
    $("#tear").text("");
    $("#userWin").text("");
    $("#userLoser").text("");
    $("#winRate").text("");
}

/** 승률(%) = 승 ÷ (승 + 패) × 100. 경기가 없으면 "-" */
function getWinRate(win, lose) {
    var w = Number(win) || 0;
    var l = Number(lose) || 0;
    if (w + l === 0) {
        return "0%";
    }
    return Math.round(w / (w + l) * 100) + "%";
}

/** 점수로 등급(tear) 문자 구하기 */
function getTear(score) {
    if (score < 20) return "Bronze";
    if (score < 40) return "Sliver";
    if (score < 60) return "Platinum";
    if (score < 80) return "Gold";
    if (score < 90) return "Diamond";
    if (score < 100) return "Master";
    return "Challenger";
}
// 브론즈, 실버, 골드, 플레티넘, 마스터, 첼린저

// 맨 위 탭(탭1~탭5): 누른 탭을 선택 표시하고, 그 탭의 아래 공간(pane)만 보이게 함
// 각 탭은 data-pane 속성에 자기 아래 공간의 id를 가지고 있음
$(".game_tab").on("click", function () {
    var paneId = $(this).data("pane");

    $(".game_tab").removeClass("on");
    $(this).addClass("on");

    $(".game_pane").removeClass("on");
    $("#" + paneId).addClass("on");
});
