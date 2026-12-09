/*
 * 건강 화면
 *
 * 아래 값들은 DB 연결 전 임시 값입니다. DB가 생기면 서버에서 받아온 값으로 바꿉니다.
 * - 키, 현재 몸무게, 시작 몸무게: 프로필/체중 기록에서 가져올 값
 * - 목표 몸무게: 지금은 브라우저(localStorage)에 저장 → 새로고침해도 유지, 나중에 서버 저장으로 교체
 */
var HEIGHT_CM = 175;           // 키 (cm)
var START_WEIGHT = 90;         // 다이어트 시작 몸무게 (kg)
var CURRENT_WEIGHT = 80;       // 현재 몸무게 (kg)
var DEFAULT_GOAL_WEIGHT = 70;  // 저장된 목표가 없을 때 쓰는 기본 목표 몸무게 (kg)
var GOAL_STORAGE_KEY = "health.goalWeight";

/**************** PAGE 로드시 값 세팅 *****************/
renderAll(loadGoalWeight());

// 저장 버튼: 입력한 목표 몸무게를 저장하고 목표 BMI, 진행률을 다시 계산
$("#btnGoalSave").on("click", function () {
    var goal = parseFloat($("#goalWeight").val());
    if (isNaN(goal) || goal < 20 || goal > 300) {
        alert("목표 몸무게를 20~300 사이의 숫자로 입력하세요.");
        return;
    }
    localStorage.setItem(GOAL_STORAGE_KEY, String(goal));
    renderAll(goal);
});

/** BMI = 몸무게(kg) ÷ 키(m)의 제곱 */
function calcBmi(weightKg, heightCm) {
    var m = heightCm / 100;
    return weightKg / (m * m);
}

/** 소수 첫째 자리까지 문자열로 (예: 26.12 → "26.1") */
function fmt1(n) {
    return (Math.round(n * 10) / 10).toFixed(1);
}

/**
 * 진행률(%) = (시작 − 현재) ÷ (시작 − 목표) × 100
 * 0~100 사이로 제한. 시작이 목표보다 낮거나 같으면(늘리는 목표) 달성 여부만 봅니다.
 */
function calcProgress(startWeight, currentWeight, goalWeight) {
    if (startWeight <= goalWeight) {
        return currentWeight <= goalWeight ? 100 : 0;
    }
    var p = (startWeight - currentWeight) / (startWeight - goalWeight) * 100;
    return Math.max(0, Math.min(100, Math.round(p)));
}

function loadGoalWeight() {
    var v = parseFloat(localStorage.getItem(GOAL_STORAGE_KEY));
    return isNaN(v) ? DEFAULT_GOAL_WEIGHT : v;
}

/** 화면의 모든 숫자를 목표 몸무게 기준으로 다시 그림 */
function renderAll(goalWeight) {
    // 현재
    $("#curHeight").text(HEIGHT_CM);
    $("#curWeight").text(fmt1(CURRENT_WEIGHT));
    var curBmi = calcBmi(CURRENT_WEIGHT, HEIGHT_CM);
    $("#curBmi").text(fmt1(curBmi));
    var status = bmiStatus(curBmi);
    $("#curBmiStatus").text(status.text).attr("class", "bmi_badge " + status.cls);

    // 목표 (키는 현재 키와 같음)
    $("#goalHeight").text(HEIGHT_CM);
    $("#goalWeight").val(goalWeight);
    $("#goalBmi").text(fmt1(calcBmi(goalWeight, HEIGHT_CM)));

    // 진행률 (동그라미 그래프)
    var progress = calcProgress(START_WEIGHT, CURRENT_WEIGHT, goalWeight);
    document.getElementById("donut").style.setProperty("--p", progress);
    $("#donutText").text(progress + "%");

    var remain = Math.max(0, CURRENT_WEIGHT - goalWeight);
    $("#remainText").text(remain > 0 ? "목표까지 " + fmt1(remain) + " kg 남음" : "목표를 달성했어요!");

    // 최근 한 달 몸무게 그래프 (목표 몸무게를 점선으로 같이 표시)
    renderWeightChart(getWeightRecords(), goalWeight);
}

/**
 * BMI 판정 (대한비만학회 기준을 단순화)
 * 18.5 미만 저체중 / 23 미만 정상 / 25 미만 과체중 / 25 이상 비만
 */
function bmiStatus(bmi) {
    if (bmi < 18.5) return { text: "저체중", cls: "bmi_low" };
    if (bmi < 23)   return { text: "정상",   cls: "bmi_normal" };
    if (bmi < 25)   return { text: "과체중", cls: "bmi_over" };
    return { text: "비만", cls: "bmi_obese" };
}

/* =========================
 * 최근 한 달 몸무게 그래프
 * ========================= */

/** 'YYYY-MM-DD' 문자열 (로컬 날짜 기준) */
function ymd(date) {
    var m = String(date.getMonth() + 1).padStart(2, "0");
    var d = String(date.getDate()).padStart(2, "0");
    return date.getFullYear() + "-" + m + "-" + d;
}

/**
 * 몸무게 기록 목록 [{date: "YYYY-MM-DD", weight: 숫자}, ...]
 * 지금은 DB가 없어서 임시 예시 데이터를 만들어 돌려줍니다. (오늘 기준 최근 30일, 마지막 값은 현재 몸무게)
 * DB가 생기면 이 함수만 서버 조회(ajaxRequest)로 바꾸면 됩니다.
 */
function getWeightRecords() {
    var daysAgo = [29, 26, 22, 19, 15, 12, 8, 5, 2, 0];
    var weights = [89.2, 88.5, 87.7, 86.8, 85.6, 84.3, 83.1, 82.0, 81.0, CURRENT_WEIGHT];
    var records = [];
    for (var i = 0; i < daysAgo.length; i++) {
        var d = new Date();
        d.setDate(d.getDate() - daysAgo[i]);
        records.push({ date: ymd(d), weight: weights[i] });
    }
    return records;
}

/** 'YYYY-MM-DD'를 오늘 기준 며칠 전인지로 바꿈 (0 = 오늘) */
function daysBeforeToday(dateStr) {
    var p = dateStr.split("-");
    var target = new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10));
    var today = new Date();
    today = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    return Math.round((today - target) / 86400000);
}

/** 꺾은선 그래프를 SVG로 그림 (라이브러리 없이) */
function renderWeightChart(records, goalWeight) {
    var $box = $("#weightChart");

    // 최근 30일 안의 기록만, 오래된 순서로
    var list = records.filter(function (r) {
        var ago = daysBeforeToday(r.date);
        return ago >= 0 && ago <= 29;
    }).sort(function (a, b) {
        return a.date < b.date ? -1 : 1;
    });

    if (list.length === 0) {
        $box.html('<p class="dash_desc">최근 한 달 기록이 없어요.</p>');
        return;
    }

    var W = 380, H = 165, padL = 40, padR = 14, padT = 14, padB = 26;   // H = 그래프 높이 (카드 높이를 줄이려면 이 값을 낮춤)
    var plotW = W - padL - padR, plotH = H - padT - padB;

    // y축 범위: 기록과 목표 몸무게가 모두 들어가게 위아래로 1kg씩 여유
    var values = list.map(function (r) { return r.weight; }).concat([goalWeight]);
    var min = Math.floor(Math.min.apply(null, values) - 1);
    var max = Math.ceil(Math.max.apply(null, values) + 1);

    function xOf(dateStr) {                         // 30일 전(왼쪽 끝) ~ 오늘(오른쪽 끝)
        return padL + (29 - daysBeforeToday(dateStr)) / 29 * plotW;
    }
    function yOf(w) {
        return padT + (max - w) / (max - min) * plotH;
    }

    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="최근 한 달 몸무게 그래프">';

    // 가로 눈금선 + kg 숫자 (5칸)
    for (var i = 0; i <= 4; i++) {
        var v = min + (max - min) * i / 4;
        var y = yOf(v);
        svg += '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '" stroke="#f2f4f6" stroke-width="1"/>';
        svg += '<text x="' + (padL - 6) + '" y="' + (y + 3) + '" font-size="10" fill="#8b95a1" text-anchor="end">' + fmt1(v) + '</text>';
    }

    // 목표 몸무게 점선
    var gy = yOf(goalWeight);
    svg += '<line x1="' + padL + '" y1="' + gy + '" x2="' + (W - padR) + '" y2="' + gy + '" stroke="#f04452" stroke-width="1.2" stroke-dasharray="4 3"/>';
    svg += '<text x="' + (W - padR) + '" y="' + (gy - 4) + '" font-size="10" fill="#f04452" text-anchor="end">목표 ' + fmt1(goalWeight) + 'kg</text>';

    // 날짜 라벨: 맨 왼쪽(30일 전), 가운데, 맨 오른쪽(오늘)
    [29, 14, 0].forEach(function (ago) {
        var d = new Date();
        d.setDate(d.getDate() - ago);
        var x = padL + (29 - ago) / 29 * plotW;
        var anchor = ago === 29 ? "start" : (ago === 0 ? "end" : "middle");
        svg += '<text x="' + x + '" y="' + (H - 8) + '" font-size="10" fill="#8b95a1" text-anchor="' + anchor + '">' + (d.getMonth() + 1) + '/' + d.getDate() + '</text>';
    });

    // 꺾은선
    var points = list.map(function (r) { return xOf(r.date) + "," + yOf(r.weight); }).join(" ");
    if (list.length > 1) {
        svg += '<polyline points="' + points + '" fill="none" stroke="#3182f6" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>';
    }

    // 점 (마지막 점은 크게 + 값 표시)
    list.forEach(function (r, idx) {
        var isLast = idx === list.length - 1;
        svg += '<circle cx="' + xOf(r.date) + '" cy="' + yOf(r.weight) + '" r="' + (isLast ? 5 : 3.5) + '" fill="' + (isLast ? '#3182f6' : '#fff') + '" stroke="#3182f6" stroke-width="2"/>';
    });
    // 마지막 점의 값: 선이 지나가는 위쪽이 아니라 점 아래쪽에 표시하고, 흰 테두리를 둘러 선/눈금과 겹쳐도 읽히게 함
    var last = list[list.length - 1];
    svg += '<text x="' + (xOf(last.date) + 4) + '" y="' + (yOf(last.weight) + 18) + '" font-size="11" font-weight="bold" fill="#191f28" text-anchor="end" stroke="#fff" stroke-width="3" paint-order="stroke">' + fmt1(last.weight) + 'kg</text>';

    svg += '</svg>';
    $box.html(svg);
}
