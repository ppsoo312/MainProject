/**************** PAGE 로드시 값 세팅 *****************/
showAge("");
selectUserInfo();

function selectUserInfo() {
    var params = {};
    params["userId"] = userId;
    
    // 내 정보를 서버에서 받아 입력칸에 채움 (아이디는 서버가 세션으로 알고 있음)
    ajaxRequest("/main/my/selectUserInfo", params, function (res) {
        var data = res.user;
        if (!data) {
            return;
        }
        setFormData(data);                   // name 속성이 같은 입력칸에 한 번에 채움 (common.js)
        $("#userId").text(data.userId);      // 아이디는 입력칸이 아니라 글자라서 따로
        showAge(data.birthday);
    });
};

// 생일을 고르면 나이를 자동 계산해서 보여 줌 (나이는 DB에 저장하지 않음)
$("#birthday").on("change", function () {
    showAge($(this).val());
});

/** 나이 표시 (입력칸이 아니라 글자). 생일이 없으면 안내 문구 */
function showAge(birthday) {
    var age = calcAge(birthday);
    $("#userAge").text(age === "" ? "생일을 선택하면 자동 계산" : age + " 세");
}

// 저장 버튼: 개인정보 + 프로필 전체 저장
$("#btnUserSave").on("click", function () {
    var params = getFormData();   // name 속성을 key로 입력값을 한 번에 모음 (common.js)
    params["userId"] = userId;

    if (!params["userName"]) {
        alert("이름을 입력하세요.");
        $("#userName").focus();
        return;
    }

    ajaxRequest("/main/my/updateUserInfo", params, function (res) {
        if (res.success) {
            alert("저장되었습니다.");
        } else {
            alert(res.message);
        }
    });
});

/** 'YYYY-MM-DD' 생일로 만 나이 계산. 비었거나 미래 날짜면 빈 문자열 */
function calcAge(birthday) {
    if (!birthday) {
        return "";
    }
    var p = birthday.split("-");
    var today = new Date();
    var age = today.getFullYear() - parseInt(p[0], 10);
    var monthDiff = (today.getMonth() + 1) - parseInt(p[1], 10);
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < parseInt(p[2], 10))) {
        age--;   // 올해 생일이 아직 안 지났으면 한 살 뺌
    }
    return age >= 0 ? age + "" : "";
}
