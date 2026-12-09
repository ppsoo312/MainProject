package com.main.mainproject.controller;

import java.util.HashMap;
import java.util.Map;

import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RestController;

import com.main.mainproject.service.UserService;

import jakarta.annotation.Resource;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;

@RestController
public class UserController {

    @Resource(name = "userService")
    UserService userService;

    /** 개인정보 조회 (로그인한 본인) */
    @RequestMapping(value = "/main/my/selectUserInfo", method = RequestMethod.POST)
    public Map<String, Object> selectUserInfo(@RequestBody Map<String, Object> map, HttpServletRequest request) {
        Map<String, Object> result = new HashMap<>();
        // 화면에서 온 userId 대신 세션 아이디 사용 (다른 사람 정보 조회 방지)
        map.put("userId", getSessionUserId(request));
        result.put("user", userService.selectUserInfo(map));
        return result;
    }

    /** 개인정보 수정 (로그인한 본인). 아이디는 화면 값이 아니라 세션 값을 씁니다. */
    @RequestMapping(value = "/main/my/updateUserInfo", method = RequestMethod.POST)
    public Map<String, Object> updateUserInfo(@RequestBody Map<String, Object> map, HttpServletRequest request) {
        Map<String, Object> result = new HashMap<>();
        String userId = getSessionUserId(request);
        if (userId == null) {
            result.put("success", false);
            result.put("message", "로그인 정보를 찾을 수 없습니다.");
            return result;
        }

        String message = userService.updateUserInfo(map);
        if (message != null) {
            result.put("success", false);
            result.put("message", message);
            return result;
        }

        // 상단에 표시되는 이름이 바로 바뀌도록 세션 값도 갱신
        @SuppressWarnings("unchecked")
        Map<String, Object> sessUser = (Map<String, Object>) request.getSession(false).getAttribute(LoginController.SESS_USER);
        sessUser.put("userName", map.get("userName"));

        result.put("success", true);
        return result;
    }

    /** 세션에 담긴 로그인 사용자 아이디 (없으면 null) */
    private String getSessionUserId(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session == null) {
            return null;
        }
        Object sessUser = session.getAttribute(LoginController.SESS_USER);
        if (!(sessUser instanceof Map)) {
            return null;
        }
        Object userId = ((Map<?, ?>) sessUser).get("userId");
        return userId == null ? null : userId.toString();
    }
}
