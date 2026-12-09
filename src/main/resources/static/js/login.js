/**************** PAGE 로드시 값 세팅 *****************/
$("#userId").focus();

// 아이디, 비밀번호가 모두 입력돼야 로그인 버튼 활성화
$("#userId, #userPw").on("input", function () {
    var filled = $("#userId").val().trim() !== "" && $("#userPw").val() !== "";
    $("#btnLogin").prop("disabled", !filled);
    $("#loginMessage").text("");
});

// 로그인 버튼 클릭, 또는 입력칸에서 Enter (form submit)
$("#loginForm").on("submit", function () {
    var params = {};
    params["userId"] = $("#userId").val().trim();
    params["userPw"] = $("#userPw").val();

    if (!params["userId"] || !params["userPw"]) {
        $("#loginMessage").text("아이디와 비밀번호를 입력하세요.");
        return;
    }

    ajaxRequest("/login/actionLogin", params, function (res) {
        if (res.success) {
            location.href = "/";   // 메인 화면으로 이동
        } else {
            $("#loginMessage").text(res.message);
            $("#userPw").val("").focus();
            $("#btnLogin").prop("disabled", true);
        }
    });
});
