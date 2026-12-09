console.log("모바일 main.js 연결됨");

if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js");
}

$(function () {
    loadList();

    // 저장: 서버가 아니라 핸드폰 안(IndexedDB)에 저장. 밖에서도 동작합니다.
    $("#btnSave").on("click", function () {
        var content = $("#content").val().trim();
        if (!content) {
            alert("기록할 내용을 입력하세요.");
            return;
        }

        var record = {
            id: createUuid(),
            content: content,
            createdAt: new Date().toISOString(),
            synced: false               // 아직 서버로 안 보냄
        };

        dbPut(STORE_RECORD, record).then(function () {
            $("#content").val("");
            loadList();
        });
    });

    // 동기화: 서버에 연결됐을 때만 성공합니다.
    $("#btnSync").on("click", syncRecords);
});

/** 조회: 항상 핸드폰 안(IndexedDB)에서 불러옵니다. */
function loadList() {
    dbGetAll(STORE_RECORD).then(function (list) {
        list.sort(function (a, b) {
            return a.createdAt < b.createdAt ? 1 : -1;   // 최신순
        });

        var $ul = $("#recordList").empty();
        list.forEach(function (r) {
            var mark = r.synced ? "[동기화됨]" : "[미전송]";
            $("<li>").text(r.content + " (" + r.createdAt + ") " + mark).appendTo($ul);
        });
    });
}

/**
 * 동기화
 * 1) 보내기: 미전송 기록을 서버로 보냄
 * 2) 받기: 서버의 전체 기록을 받아 핸드폰에 덮어 저장 (PC에서 입력한 기록도 들어옴)
 */
function syncRecords() {
    dbGetAll(STORE_RECORD).then(function (list) {
        var unsynced = list.filter(function (r) {
            return !r.synced;
        }).map(function (r) {
            return { id: r.id, content: r.content, createdAt: r.createdAt };
        });

        $("#status").text("동기화 중...");

        ajaxRequest("/main/syncRecords", { records: unsynced }, function (res) {
            var serverRecords = (res.records || []).map(function (r) {
                r.synced = true;
                return r;
            });

            dbPutAll(STORE_RECORD, serverRecords).then(function () {
                $("#status").text("동기화 완료: 보냄 " + unsynced.length + "건 / 서버 전체 " + serverRecords.length + "건");
                loadList();
            });
        }, function () {
            $("#status").text("서버에 연결할 수 없습니다. 기록은 핸드폰에 저장되어 있습니다.");
        });
    });
}
