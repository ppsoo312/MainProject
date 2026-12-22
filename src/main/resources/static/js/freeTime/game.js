/**************** PAGE 로드시 값 세팅 *****************/
var EQUIP_SLOT_COUNT = 10;   // 장착 슬롯 수

selectCharacterList();

// 캐릭터를 바꾸면 그 캐릭터 정보를 서버에서 다시 조회
$("#playerCharacterId").on("change", function () {
    selectCharacterDetail();
});

/** 내 캐릭터 목록 조회 → 드롭다운 채우기 → 첫 번째 캐릭터 정보 조회 */
function selectCharacterList() {
    ajaxRequest("/main/game/selectCharacterList", {}, function (res) {
        var list = res.data || [];
        var $select = $("#playerCharacterId").empty();

        list.forEach(function (row) {
            $("<option>").val(row.playerCharacterId).text(row.characterName).appendTo($select);
        });

        if (list.length === 0) {
            $("<option>").val("").text("캐릭터 없음").appendTo($select);
        }
        selectCharacterDetail();      // 목록을 받은 뒤에 조회해야 선택된 캐릭터가 있음
    });
}

/** 드롭다운에서 고른 캐릭터의 정보 + 장착 장비 조회 */
function selectCharacterDetail() {
    var params = {};
    params["playerCharacterId"] = $("#playerCharacterId").val();

    ajaxRequest("/main/game/selectCharacterDetail", params, function (res) {
        var data = res.data;
        if (!data) {
            clearCharacterInfo();
            return;
        }
        var info = data.info;
        $("#characterName").text(info.characterName);
        $("#characterLevel").text("Lv." + info.characterLevel);
        $("#characterRace").text(info.race || "-");
        $("#totalAtk").text(info.totalAtk);
        $("#totalDef").text(info.totalDef);
        renderEquipList(data.equipList || []);
    });
}

/** 장착 장비 10칸 그리기. 슬롯 번호(1~10)대로 놓고, 비어 있는 슬롯은 "-" */
function renderEquipList(list) {
    var bySlot = {};
    list.forEach(function (row) {
        bySlot[row.equipSlotId] = row;
    });

    var $grid = $("#equipGrid").empty();
    for (var slot = 1; slot <= EQUIP_SLOT_COUNT; slot++) {
        var row = bySlot[slot];
        var hasItem = row && row.itemName;
        var $cell = $("<div>").addClass("game_equip").toggleClass("empty", !hasItem);

        $("<div>").addClass("game_equip_slot").text(row && row.slotName ? row.slotName : "슬롯 " + slot).appendTo($cell);
        $("<div>").addClass("game_equip_name").text(hasItem ? row.itemName : "-").attr("title", hasItem ? row.itemName : "").appendTo($cell);
        $("<div>").addClass("game_equip_star").text(hasItem ? getStarText(row.starLevel) : "").appendTo($cell);
        $cell.appendTo($grid);
    }
}

/** 성 수 → "★3" 형태 (0성이면 "0성") */
function getStarText(star) {
    var s = Number(star) || 0;
    return s > 0 ? "★" + s : "0성";
}

/** 정보가 없을 때 화면 비우기 */
function clearCharacterInfo() {
    $("#characterName").text("");
    $("#characterLevel").text("");
    $("#characterRace").text("");
    $("#totalAtk").text("");
    $("#totalDef").text("");
    renderEquipList([]);
}

// 맨 위 탭(탭1~탭5): 누른 탭을 선택 표시하고, 그 탭의 아래 공간(pane)만 보이게 함
// 각 탭은 data-pane 속성에 자기 아래 공간의 id를 가지고 있음
$(".game_tab").on("click", function () {
    var paneId = $(this).data("pane");

    $(".game_tab").removeClass("on");
    $(this).addClass("on");

    $(".game_pane").removeClass("on");
    $("#" + paneId).addClass("on");
});
