# MainProject 작업 노트

> 새 채팅에서 이어서 작업할 때 가장 먼저 읽는 문서. 작업이 끝날 때마다 "현재 상태"와 "할 일"을 갱신한다.
> 마지막 갱신: 2026-11-27 (건강/게임 화면 뼈대 완료, 다음은 H2 파일 DB 연결)

## 1. 프로젝트 개요
- **목적**: 구조 공부용 개인 프로젝트. 회사 프로젝트가 아님. (g1express의 `.kiro/steering/ocs/dev-rules.md`는 OCS 업무용이라 **이 프로젝트에 적용하지 않음**)
- **만들려는 것**: 혼자 쓰는 체크/기록 앱. PC 웹 + 핸드폰 PWA(아이폰). 서버(백단)는 하나를 같이 씀.
- **위치**: `D:\MainProject` (git 저장소 없음, Maven 프로젝트)
- **환경**: IntelliJ IDEA Ultimate 2023.2, Windows

## 2. 기술 스택
| 항목 | 값 |
|---|---|
| Spring Boot | 4.1.2 (웹 의존성 이름이 `spring-boot-starter-webmvc`, 3.x와 다름) |
| Java | 17 (`C:\Users\YounSooPark\.jdks\openjdk-17.0.2`) |
| 빌드 | Maven (`pom.xml`). 의존성: webmvc, devtools, lombok, webmvc-test |
| 패키지 | `com.main.mainproject` (그룹 `com.main`, 아티팩트 `MainProject`) |
| 프론트 | HTML + jQuery 4.1.0 (`js/lib/jquery-4.1.0.min.js`) + 순수 CSS (`css/style.css` 하나) |
| DB | **아직 없음**. MSSQL Express 사용 예정 (미설치). MyBatis, JDBC 드라이버도 `pom.xml`에 아직 없음 |
| 서버 임시 저장 | `MainService`의 메모리 (서버 재시작 시 사라짐) |

## 3. 작업 규칙 (사용자 선호)
- 한국어로 답한다. 설명은 짧고 쉽게. **추천할 때는 말 대신 ASCII 구조 그림**으로 보여 준다.
- "수정하지 말고", "추천만"이라고 하면 **파일을 수정하지 않는다**.
- Controller는 `@RestController` + `@Resource(name="...")` 주입 + **메서드마다 `@RequestMapping(value="/주소", method=RequestMethod.POST)`** (클래스 위 공통 `@RequestMapping` 안 씀). g1express 스타일에 맞춤.
- 서버 호출은 **POST + JSON**, `common.js`의 `ajaxRequest(url, params, successFunc, errorFunc, async)`로 통일.
- 백단 구조는 **Controller → Service → Mapper 인터페이스 → XML + DTO** 로 만들 예정.
- 항목 이름은 **서버(DB 컬럼) 기준**으로 PC, 모바일 모두 맞춘다. 기록의 `id`는 UUID이고 **처음 만든 쪽에서 한 번만** 만든다.
- 디자인은 토스 앱 느낌의 다크 카드 테마. CSS는 `style.css` 하나만 쓴다.
- 이 프로젝트는 git이 없어서 디자인을 크게 바꾸기 전에는 **백업**을 먼저 한다 (`backup/` 폴더, 필요 없으면 삭제해도 됨).
- 파일 경로는 항상 절대경로를 쓴다 (터미널 작업 폴더가 바뀌어 있을 수 있음). Windows는 파일명 대소문자를 구분하지 않으니 `MainController`처럼 대문자로 시작하는 이름을 쓴다.
- 파일을 고친 뒤 `get_diagnostics`로 확인한다. 서버는 AI가 실행할 수 없으니 **Java 파일을 바꿨으면 "서버 다시 실행"**, 정적 파일(html/js/css)만 바꿨으면 `Ctrl+F9` 후 `Ctrl+F5`라고 안내한다.
- 개인 계정 비밀번호 같은 실제 값은 코드와 `schema.sql`에 넣지 않는다 (계정은 DB 파일 `data/`에만 있고, `data/`는 git에 올리지 않는다).

## 4. 폴더 구조
```
D:\MainProject
├── PROJECT_NOTES.md                 ← 이 문서
├── pom.xml
├── backup/tab-before/               ← 탭 디자인 변경 전 백업 (삭제 가능)
└── src/main
    ├── java/com/main/mainproject
    │   ├── MainProjectApplication.java
    │   ├── config/        WebConfig.java, LoginInterceptor.java
    │   ├── controller/    MainController, LoginController, MenuController
    │   ├── service/       MainService, LoginService, MenuService
    │   ├── mapper/        (비어 있음, DB 연결 후 사용)
    │   └── dto/           (비어 있음)
    └── resources
        ├── application.properties   (비어 있음, DB 연결 시 사용)
        ├── mapper/                  (비어 있음, MyBatis XML 위치 예정)
        └── static
            ├── manifest.json        PWA 설정 (start_url = /html/mobile/main.html)
            ├── sw.js                Service Worker (CACHE_NAME = mainproject-v9, PC용 common.js는 저장 안 함)
            ├── css/style.css        모든 화면 공통 스타일
            ├── html
            │   ├── main.html        PC 메인 틀 (상단바 + 왼쪽 메뉴 + 탭/iframe)
            │   ├── login.html       로그인 화면
            │   ├── home.html        홈 탭 화면 (짙은 회색 바탕)
            │   ├── my/userInfo.html 개인정보 화면 (검정 바탕)
            │   ├── mobile/main.html 모바일 화면 (저장, 동기화, 목록)
            │   ├── common/          (비어 있음)
            │   ├── record/, system/ 예전 테스트 화면 (메뉴에서 안 씀)
            └── js
                ├── lib/jquery-4.1.0.min.js
                ├── common/common.js        ajaxRequest, createUuid (401이면 로그인 화면으로)
                ├── common/indexedDb.js     dbPut, dbPutAll, dbGetAll (핸드폰 안 저장소)
                ├── main.js, login.js, my/userInfo.js
                └── mobile/main.js
```

## 5. 서버 API (모두 POST + JSON)
| 주소 | 하는 일 | 로그인 확인 |
|---|---|---|
| `/` | `/html/main.html`로 forward (WebConfig) | 함 |
| `/login/actionLogin` | 아이디, 비밀번호 확인 후 세션 `SESS_USER` 저장 | 안 함 |
| `/login/actionLogout` | 세션 삭제 | 안 함 |
| `/login/selectLoginInfo` | 로그인 사용자 `{userId, userName}` | 안 함 |
| `/main/menu/selectMenuList` | `{menuLevel:1}` → 대메뉴, `{menuId:"MAIN"}` → 그 아래 트리 | 함 |
| `/main/selectButton` | 연결 테스트용 (현재 화면에서 안 씀) | 함 |
| `/main/syncRecords` | 모바일 동기화 (미전송 기록 받고 서버 전체 기록 반환, 메모리 저장) | **안 함** |

`LoginInterceptor` 적용: `/`, `/html/**`, `/main/**`. 제외: `/html/login.html`, `/html/mobile/**`, `/main/syncRecords`.
로그인 실패 시 화면 요청은 `/html/login.html`로 이동, API는 401.

## 6. 메뉴 (`MenuService.MENU_LIST`)
항목: `menuId, parentId, menuLevel(1~3), menuName, linkUrl(3레벨만), sortOrder, bgColor`.
현재: `기본메뉴(MAIN) > 마이메뉴(MAIN-01) > 개인정보(MAIN-0101, bgColor "#000")`.
- 메뉴 추가는 `MENU_LIST`에 한 줄 + 3레벨이면 `linkUrl` 위치에 HTML 만들기. 서버 재시작 필요.
- `bgColor`는 탭 열 때 흰색이 번쩍이지 않게 iframe에 미리 칠하는 색. 화면 바탕색과 같게 적는다.
- 1레벨이 2개 이상이면 왼쪽에 대메뉴 목록이 자동으로 보이고, 1개면 숨김.

## 7. 화면 디자인 규칙
- **PC 메인 화면은 IntelliJ 배치** (`html/main.html`, 스타일은 `css/main.css`, 동작은 `js/main.js`). 번호는 사용자가 준 캡처 기준.
  - 상단: 1 로고(`#ide_logo`), 2 프로젝트명, 7 사용자 정보(`#userInfo`), 8 사람 아이콘(`#btnUser`, 누르면 `#userPopup`에 이름/아이디/구분/로그아웃이 펼쳐짐, 바깥 클릭 시 닫힘)
  - 왼쪽 막대 3(`#ide_leftbar`): 대메뉴 버튼(이름 첫 글자). 누르면 4(`#l_menu_list`, 메뉴 트리) 패널이 열리고, **열린 대메뉴를 다시 누르면 패널이 닫힘.**
  - 5(`#side_desc`): 메뉴 소개. 대메뉴 선택 시 대메뉴 소개, 화면 메뉴를 열면 그 메뉴 소개. 소개 글은 서버 `MenuService.MENU_LIST`의 `menuDesc`.
  - 6: 탭 + 화면(`#tab_list`, `#tab_content`). 9: 아래 패널(`#ide_bottom`, 내용 미정). 10: 오른쪽 막대(`#ide_rightbar`, 항목 미정이라 빈 버튼).
  - 끌어서 크기 조절하는 경계선 3개 (`main.js`의 `bindResizer`): 아래 패널 위(`#ide_resizer`, 높이), 소개 위(`#desc_resizer`, 높이), 메뉴와 탭 사이(`#side_resizer`, 폭). 경계선은 `resizer_h`(위아래) / `resizer_v`(좌우) 클래스, IntelliJ처럼 색은 안 바뀌고 마우스 모양만 바뀜.
  - 스크롤바는 `style.css` 맨 위의 `::-webkit-scrollbar` 규칙으로 메인 화면과 탭 안 화면 모두 IntelliJ 모양(화살표 없는 얇은 반투명 막대). `scrollbar-color` 속성은 쓰지 않는다(크롬에서 이 규칙이 무시됨).
  - 이 화면의 스타일은 `style.css`가 아니라 **`main.css`**에 있다 (`style.css`에서 메인 화면 규칙은 삭제함).
  - **외형도 IntelliJ 새 UI 다크 테마를 따른다** (구조만이 아니라 생김새까지): 평평한 패널 + 1px 경계선, 둥근 카드/알약 탭 없음. 색: 창 바탕 `#1e1f22`, 패널 `#2b2d30`, 경계선 `#393b40`, 글자 `#dfe1e5`, 보조 글자 `#868a91`, 선택 `#2e436e`, 강조 `#3574f0`. 메뉴 트리는 화살표 + 폴더/파일 아이콘 + 줄 전체 선택색, 탭은 선택 시 아래 파란 밑줄, 아래 패널은 머리줄(탭 라벨) 포함. 메인 화면을 고칠 때 이 색과 모양을 유지한다.
- (메인 화면 안쪽 탭 화면들은 아래 규칙대로 각자 다크 카드 디자인) 메인 바탕 `#000`, 카드 `#1c1c1f`. 선택/hover는 `#2c2c30`.
- 탭 안 화면(iframe)은 별도 페이지라서 **각 페이지가 `style.css`를 직접 불러와야** 한다.
  | 화면 바탕 | `<body>` 클래스 | `bgColor` |
  |---|---|---|
  | 흰색 (기본) | 없음 | `null` |
  | 검정 | `page_body` | `"#000"` |
  | 짙은 회색 | `page_body home_body` | `"#1c1c1f"` |
  | 연회색 (밝은 카드 화면, 건강 등) | `light_body` | `"#f2f4f6"` |
- 밝은 카드 화면(`everyday/health.html`): 토스 건강 화면처럼 연회색 바탕 + 흰 카드. 클래스 `dash_wrap`(카드 줄), `dash_card`(폭은 HTML에서 지정), `dash_icon`, `dash_title`, `dash_desc`, `dash_btn`. 현재 **체중 기록 카드 1개만** 있고 버튼은 아직 동작 없음. 카드는 `dash_wrap` 안에 `dash_card`를 추가하면 나란히 늘어남.
- 건강 화면 윗줄: **사람 아이콘(SVG) | 다이어트 진행률(동그라미 그래프) | 현재(키, 몸무게, BMI) | 목표(키, 목표 몸무게 입력, 목표 BMI, 저장 버튼)**, 아랫줄에 체중 기록 카드. 계산: BMI = 몸무게 ÷ 키(m)², 진행률 = (시작−현재) ÷ (시작−목표) × 100. 동그라미 그래프는 CSS `conic-gradient`(`--p` 값 0~100)로 그림.
  - 현재 BMI 아래에 **상태 배지**(저체중 <18.5 / 정상 <23 / 과체중 <25 / 비만 ≥25, `bmi_badge`). 목표 카드 오른쪽에 **최근 한 달 몸무게 꺾은선 그래프**(SVG, 목표 몸무게 점선 포함). 그래프 데이터는 `getWeightRecords()`가 **임시 예시 데이터**를 반환 → DB 연결 후 서버 조회로 교체. 체중 기록 카드의 `기록하기` 버튼은 아직 동작 없음(기록 입력이 만들어지면 그래프에 반영).
  - **임시 값**(`health.js` 위쪽): 키 175, 시작 90, 현재 80, 기본 목표 70. 목표 몸무게는 브라우저 `localStorage`(`health.goalWeight`)에 저장. DB 연결 후 서버 값/저장으로 교체할 것.
- 게임 화면(`freeTime/game.html`): 어두운 바탕(`game_body`, `#16161d`) + 보라색 강조(`#5b3df5`). **화면 뼈대만 있고 기능/실제 내용은 없음(글자는 임시 이름)**. 구성: 맨 위 탭 묶음(탭1~탭5) + 선택 상자 3개는 모든 탭이 공유. **탭마다 아래 공간(`game_pane`, id `gamePane1~5`)이 따로 있고 누른 탭의 공간만 보임**(`game.js`, 각 탭 버튼의 `data-pane`). **탭1 아래**: 큰 그림 + 이름 → 요약 패널 4개 → 왼쪽/오른쪽 두 열(탭A~D, 목록 줄, 버튼) → 아래 동그라미 아이콘. **탭2~5 아래**: 빈 내용 영역(`game_empty`)만 있음. 탭A~D 같은 안쪽 탭은 아직 동작 없음. 클래스는 `game_*`. 각 영역의 기능은 사용자가 나중에 알려 주기로 함. 메뉴 `bgColor`는 `#16161d`.
- **게임 화면 RPG 탭(2026-12-16 변경)**: 머리 = 캐릭터 닉네임(`characterName`) + 레벨(`characterLevel`), 드롭다운(`playerCharacterId`) = 로그인 유저의 캐릭터 목록. 패널1 = 종족(`TB_RPG_GAME_CHARACTER.RACE`), 패널2 = 총 공격력/방어력(캐릭터 기본 + 장착 장비 기본 + 강화(`ENHANCE_*_PER_LV` x `STAR_LEVEL`) + 장비 추가 능력치 `ATK`/`DEF`), 패널3 = 장착 장비 10칸(슬롯명, 아이템명, ★성). 아래 두 열과 "1픽" 패널은 아직 임시.
  - API: `/main/game/selectCharacterList`, `/main/game/selectCharacterDetail`(`{info, equipList}`). userId는 세션 기준이고 남의 캐릭터는 조회되지 않음. 예전 연도/승률 API(`selectGameYearList`, `selectGameUserInfo`)는 삭제함.
  - `schema.sql` 변경: `TB_RPG_GAME_CHARACTER.RACE` 추가(ALTER 포함), 보유 장비 테이블 이름을 `TB_RPG_GAME_USER_CHARACTER_EQUIPMENT`로 바꾸고 `STAR_LEVEL` 추가(원래 이름이 마스터 테이블과 같아 생성되지 않았음), 장착 슬롯 테이블에 PK(캐릭터+슬롯) 추가.
  - 데이터가 비어 있으면 화면도 비어 보임(슬롯 마스터 1~10, 캐릭터, 장비를 직접 넣어야 함). 몇 성인지는 `STAR_LEVEL`로 가정한 것.
- 메뉴: `기본메뉴 > 생활&건강(MAIN-02) > 건강(MAIN-02-01)`, `기본메뉴 > 마이메뉴(MAIN-10) > 개인정보(MAIN-10-01)`.
- 공통 틀: `page_wrap`(폭은 각 화면 HTML에서 `style="width: 520px;"`로 지정), `page_title`, `page_icon`, `info_card`, `info_row`, `info_label`, `info_value`.
- 카드를 가로로 나란히 놓을 때: `page_row`로 `page_wrap`들을 감싼다 (카드 사이 간격 20px). 입력칸은 `info_input`(+ 단위는 `info_unit`).
- **폭(width)은 공통 CSS에 두지 않고 각 화면 HTML에서 지정**한다 (`page_wrap`, `info_input` 모두). 예: `<input class="info_input" style="width: 240px;">`.
- 개인정보 화면(`my/userInfo.html`): 왼쪽 **개인정보**(520px) + 오른쪽 **프로필**(520px).
  - 개인정보: 아이디(조회만), 이름(`userName`, 로그인 정보로 채움), 별명(`nickName`) 입력, 주소(`address`)는 2줄 textarea, 알림여부(`notiYn`)는 Y/N 드롭다운.
  - 프로필 입력 항목: 나이(`age`), 키(`height`), 몸무게(`weight`), 생일(`birthday`), 한줄 소개(`intro`, 2줄 textarea).
  - textarea 줄은 `<div class="info_row info_row_top">`로 쓰고 높이는 `rows="2"`로 정한다.
  - 지금은 **입력칸만 있고 저장 버튼/서버 연결은 없음** (DB 연결 후 추가).
- 글자 크기: 왼쪽 메뉴/상단 우측 12px, `page_body` 11px, 제목 14px.
- 로그인 화면: 토스 느낌(하늘색 그라데이션 배경, 흰 카드, 파란 버튼, 아이디/비밀번호를 입력해야 버튼 활성화). 토스 로고/문구는 쓰지 않음.

## 8. 모바일(PWA) 동작
- 저장 버튼 → 핸드폰(브라우저) IndexedDB `mainproject / record`에 저장 (`synced:false`). 서버 불필요.
- 목록은 항상 IndexedDB에서 조회.
- 동기화 버튼 → `/main/syncRecords`: 미전송 기록 전송, 서버 전체 기록을 받아 `synced:true`로 덮어 저장. 서버 연결 실패 시 기록은 그대로 남음.
- `sw.js`: 설치 시 `PRECACHE_FILES` 저장, `/html/mobile/`, `/js/mobile/`, `/js/common/`, `/js/lib/`, `/css/mobile/`, `/images/`는 자동 저장. **PC 화면과 API는 저장하지 않음.**
- **모바일/공통 파일을 고치면 `sw.js`의 `CACHE_NAME` 버전을 올린다** (안 올리면 핸드폰에 옛 화면이 남음).
- 개발 중 PC 크롬: F12 → Application → Service Workers에서 **Update on reload** 체크.
- 아이폰은 **HTTPS 주소**여야 오프라인 동작 (Tailscale 등으로 만들 예정, 아직 미설정).

## 9. 알려진 한계 / 주의
- DB가 없어서 서버 기록은 메모리 저장 (재시작 시 사라짐).
- 동기화는 **추가만** 처리. 수정/삭제 미지원, 매번 서버 전체 기록을 받음.
- 모바일 화면과 `/main/syncRecords`는 로그인 확인에서 빠져 있음 → **실제 핸드폰에 연결하기 전에 모바일 인증(토큰 등)을 붙여야 함.**
- 로그인은 `TB_USER`를 조회하지만 비밀번호는 아직 평문 비교다. 비밀번호 암호화(BCrypt 등)는 나중에.
- 회사 PC에서 서버를 실행하면 Windows 방화벽 창에서 **취소** (외부 접속 차단).
- 안 쓰는 파일: `html/record/*`, `html/system/*`, `/main/selectButton`, `backup/`. 필요 없으면 정리.
- `home_body`는 이름이 홈 전용처럼 보임. 회색 화면이 늘면 `bg_gray` 같은 이름으로 바꾸는 것을 고려.

## 10. 앞으로 할 일 (순서대로)
0. **[결정됨, 바로 이어서 할 작업] MSSQL을 설치하기 전까지 H2 파일 모드 + MyBatis로 DB 연습**
   - 구조: Controller → Service → Mapper 인터페이스 → XML(SQL) → H2 파일 (나중에 MSSQL로 드라이버/접속 주소만 교체).
   - 데이터 파일 위치: `D:\MainProject\data\` (프로젝트 안, `.gitignore` 대상). 서버를 껐다 켜도 데이터가 남아야 함.
   - 첫 대상: **체중 기록**(건강 화면의 `기록하기` 버튼 + 최근 한 달 그래프). 저장/조회/수정/삭제까지.
   - 할 일: ① Spring Boot 4.1.2와 맞는 MyBatis 스타터 버전 확인(안 맞으면 시작 시 오류) ② `pom.xml`에 MyBatis + H2 추가 ③ `application.properties`에 H2 파일 접속 정보 + `mybatis.mapper-locations=classpath:mapper/**/*.xml` ④ 테이블 생성 SQL(`schema.sql` 등) ⑤ DTO, Mapper, XML, Service, Controller ⑥ `health.js`의 `getWeightRecords()`와 `기록하기`를 서버 API로 교체.
   - H2는 MSSQL 호환 모드(MODE=MSSQLServer)를 쓰되 완전히 같지는 않으니 페이징/날짜 함수는 MSSQL 이전 시 확인.
1. **MSSQL Express 설치** (Developer 에디션은 운영/실사용 불가, Express 사용).
2. **기록 항목 정하기** (예: 날짜, 항목명, 체크 여부, 메모 + `updatedAt`, `deleted`) → 테이블, DTO, Mapper 인터페이스, XML 작성.
3. `pom.xml`에 MyBatis + `mssql-jdbc` 추가 (Boot 4.x와 맞는 버전 확인), `application.properties`에 접속 정보와 `mybatis.mapper-locations=classpath:mapper/**/*.xml` (비밀번호는 git에 올리지 않기).
4. **PC 기록 화면**: 입력/저장/목록을 `ajaxRequest`로 서버 API에 연결. 메뉴(`MENU_LIST`)에 등록. `MainService` 메모리 저장을 Mapper 호출로 교체.
5. **모바일 항목을 서버 컬럼과 맞추기**, 동기화에 수정/삭제(`updatedAt`, `deleted`)와 "마지막 동기화 이후 변경분만" 받기 적용.
6. **모바일 인증** 추가, `/main/syncRecords` 보호.
7. **PWA 마무리**: 아이콘 이미지, Tailscale HTTPS로 아이폰 설치 테스트.
8. 사용자 테이블 + 비밀번호 암호화, 임시 테스트 파일 정리.
9. (선택) 홈 카드 대시보드, 접힌 아이콘 메뉴 등 디자인 추가.

## 11. PC 설치 프로그램(Electron) 배포 계획 (나중에 할 일, 지금은 안 함)
> 2026-12-15 논의 내용. PC 개발이 끝난 뒤 필요할 때 진행한다.

### 11.1 결정 사항
- PC를 설치 파일(`Setup.exe`)로 배포하고 싶으면 **Electron**을 쓴다. 지금 만든 웹 소스(html/js/Spring Boot)는 **구조 변경이나 재작성이 필요 없다.**
- Electron 앱은 Chromium을 내장한 **껍데기 창**이다. 서버(Spring Boot)에 접속해서 화면만 보여 준다. 그래서 **웹(브라우저 접속)과 설치 프로그램을 동시에 사용할 수 있다.** 서버 코드는 하나만 관리한다.
- 서버 배치는 **방식 A**로 정했다: 서버 한 대에 Spring Boot + H2 파일(`data/`)을 두고, 여러 PC는 Electron(또는 브라우저)으로 접속한다. (각 PC에 서버와 DB를 전부 설치하는 방식 B는 쓰지 않는다.)
- 모바일(아이폰)은 지금 계획대로 **PWA**를 쓴다. Electron은 PC 전용이라 모바일에는 쓸 수 없다. (스토어 배포나 네이티브 기능이 필요해지면 Capacitor로 같은 웹 소스를 감쌀 수 있다.)

### 11.2 개발할 때 확인하는 방법
- 설치 파일을 매번 만들지 않는다. Spring Boot를 실행한 상태에서 Electron 개발용 창(`npx electron .`)을 띄우면 `localhost` 서버 화면이 나온다.
- html/js를 고치고 `Ctrl+R`(새로고침)로 확인한다. 평소처럼 브라우저로 확인해도 된다.
- 설치 파일을 새로 만드는 경우는 Electron 껍데기(아이콘, 창 크기, 메뉴 등)를 바꾸거나 사용자에게 배포할 때뿐이다. 화면/기능은 서버에 있어서 서버에 배포하면 설치된 프로그램도 최신 화면을 받는다.

### 11.3 배포할 때 할 일
1. **서버 PC 정하기**: Spring Boot를 계속 켜 둘 PC/서버. 여기에 `data/` 폴더(H2 파일)가 놓인다.
2. **서버 주소 고정**: 다른 PC가 접속할 IP나 도메인을 정하고, 방화벽에서 Spring Boot 포트를 연다.
3. **Electron 폴더 추가**: `electron/`에 `main.js`(창 생성, `win.loadURL("서버주소")`)와 `package.json`을 만든다. `electron-builder`로 `Setup.exe`를 빌드해 각 PC에 설치한다. 자동 업데이트가 필요하면 `electron-updater`를 추가한다.
4. **백업**: `data/mainproject.mv.db`를 주기적으로 복사한다. 이 파일이 전체 데이터다.

### 11.4 주의사항
- 설치한 프로그램은 서버에 접속해서 쓰는 구조라서 **서버가 꺼지거나 네트워크가 끊기면 빈 화면/오류 화면**이 뜬다. 지금 브라우저로 접속하는 것과 같다.
- `main.js`의 서버 주소에 `localhost`를 넣으면 "그 프로그램이 실행되는 PC 자신"을 가리킨다. **배포용 빌드에는 실제 서버 IP/도메인**을 넣는다. 개발용(`localhost`)과 배포용을 구분해서 빌드한다.
- 코드에 브라우저 종류 체크(크롬이 아니면 차단 등)가 있으면 Electron(Chromium)에서 동작하는지 확인한다. 현재 확인하지 않았다.
- H2 파일 DB는 소규모 사용에는 충분하지만, 동시 사용자가 늘면 한계가 있다. 이때 MSSQL로 바꾸고(섹션 10의 1번), 이전할 때 MyBatis XML의 SQL(H2 `MODE=MSSQLServer`와 실제 MSSQL 차이)을 점검한다.
- `AUTO_SERVER=TRUE`는 한 PC 안에서 여러 프로그램(IntelliJ DB 창 등)이 같은 H2 파일을 열게 하는 옵션이다. 다른 PC가 H2 파일에 직접 접속하는 용도가 아니다. 다른 PC는 반드시 Spring Boot를 통해서만 접근한다.
- PC를 Electron으로 설치해서 쓰더라도 **모바일 화면은 별도 작업**이다(화면 크기에 맞는 UI). 설치 방식과는 별개다.
