// 화면 파일(HTML, JS, CSS 등)을 바꾸면 이 버전 이름을 꼭 바꿔야 핸드폰에 새 파일이 반영됩니다.
const CACHE_NAME = 'mainproject-v9';

// 방법 1: 앱 설치 시 무조건 저장해 둘 핵심 파일
// 주의: 목록 중 하나라도 서버에 없으면(404) 설치 전체가 실패합니다.
const PRECACHE_FILES = [
    '/html/mobile/main.html',
    '/manifest.json',
    '/js/lib/jquery-4.1.0.min.js',
    '/js/common/indexedDb.js',
    '/js/mobile/main.js'
];

// 방법 2: 자동 저장 대상 경로 (모바일 화면 파일만)
// PC 화면 파일(/html/main.html, /js/main.js, PC용 /js/common/common.js 등)과 API 응답(/main/... 등)은 저장하지 않습니다.
// 저장하면 PC에서 고친 내용이 안 보이거나 예전 데이터가 계속 보입니다.
const STATIC_PATHS = ['/html/mobile/', '/js/mobile/', '/js/lib/', '/css/mobile/', '/images/'];

function isStaticFile(url) {
    if (url.pathname === '/manifest.json' || url.pathname === '/js/common/indexedDb.js') {
        return true;
    }
    return STATIC_PATHS.some(function (path) {
        return url.pathname.startsWith(path);
    });
}

// 설치: 핵심 파일을 핸드폰에 저장
self.addEventListener('install', function (event) {
    // 새 버전을 기다리지 않고 바로 적용 (안 하면 열린 탭을 모두 닫을 때까지 옛 파일을 계속 줌)
    self.skipWaiting();
    event.waitUntil(
        caches.open(CACHE_NAME).then(function (cache) {
            return cache.addAll(PRECACHE_FILES);
        })
    );
});

// 활성화: 버전 이름이 다른 예전 저장본 삭제
self.addEventListener('activate', function (event) {
    event.waitUntil(
        caches.keys().then(function (names) {
            return Promise.all(
                names.filter(function (name) {
                    return name !== CACHE_NAME;
                }).map(function (name) {
                    return caches.delete(name);
                })
            );
        }).then(function () {
            return self.clients.claim();   // 이미 열려 있는 화면도 새 버전이 바로 맡음
        })
    );
});

// 요청 처리: 저장된 파일이 있으면 그걸 쓰고, 없으면 서버에서 받아서 저장
self.addEventListener('fetch', function (event) {
    const request = event.request;
    const url = new URL(request.url);

    // GET 요청, 내 서버 주소, 화면 파일만 처리. 나머지(API 등)는 그대로 서버로 보냄
    if (request.method !== 'GET' || url.origin !== self.location.origin || !isStaticFile(url)) {
        return;
    }

    event.respondWith(
        caches.match(request).then(function (cached) {
            if (cached) {
                return cached;
            }
            return fetch(request).then(function (response) {
                if (response.ok) {
                    const copy = response.clone();
                    caches.open(CACHE_NAME).then(function (cache) {
                        cache.put(request, copy);
                    });
                }
                return response;
            });
        })
    );
});
