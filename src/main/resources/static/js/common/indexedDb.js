/**
 * 핸드폰(브라우저) 안 저장소 IndexedDB 공통 함수
 * 모든 함수는 Promise를 돌려줍니다. 사용 예: dbGetAll(STORE_RECORD).then(function (list) { ... });
 */
var DB_NAME = "mainproject";
var DB_VERSION = 1;          // 저장소(store)를 추가하거나 구조를 바꾸면 숫자를 올립니다.
var STORE_RECORD = "record"; // 기록 저장소

function dbOpen() {
    return new Promise(function (resolve, reject) {
        var req = indexedDB.open(DB_NAME, DB_VERSION);

        // 처음 열 때, 또는 DB_VERSION이 올라갔을 때 실행
        req.onupgradeneeded = function (e) {
            var db = e.target.result;
            if (!db.objectStoreNames.contains(STORE_RECORD)) {
                db.createObjectStore(STORE_RECORD, { keyPath: "id" });
            }
        };
        req.onsuccess = function (e) {
            resolve(e.target.result);
        };
        req.onerror = function (e) {
            reject(e.target.error);
        };
    });
}

/** 여러 건 저장 (같은 id가 있으면 덮어씀) */
function dbPutAll(storeName, items) {
    return dbOpen().then(function (db) {
        return new Promise(function (resolve, reject) {
            var tx = db.transaction(storeName, "readwrite");
            var store = tx.objectStore(storeName);
            items.forEach(function (item) {
                store.put(item);
            });
            tx.oncomplete = function () {
                db.close();
                resolve();
            };
            tx.onerror = function (e) {
                db.close();
                reject(e.target.error);
            };
        });
    });
}

/** 한 건 저장 */
function dbPut(storeName, item) {
    return dbPutAll(storeName, [item]);
}

/** 전체 조회 */
function dbGetAll(storeName) {
    return dbOpen().then(function (db) {
        return new Promise(function (resolve, reject) {
            var tx = db.transaction(storeName, "readonly");
            var req = tx.objectStore(storeName).getAll();
            req.onsuccess = function () {
                db.close();
                resolve(req.result);
            };
            req.onerror = function (e) {
                db.close();
                reject(e.target.error);
            };
        });
    });
}
