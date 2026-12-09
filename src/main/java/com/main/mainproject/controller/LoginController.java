package com.main.mainproject.controller;

import java.util.HashMap;
import java.util.Map;

import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RestController;

import com.main.mainproject.service.LoginService;

import jakarta.annotation.Resource;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;

@RestController
public class LoginController {

    /** 세션에 로그인 사용자 정보를 담는 이름 */
    public static final String SESS_USER = "SESS_USER";

    @Resource(name = "loginService")
    LoginService loginService;

    /** 로그인 */
    @RequestMapping(value = "/login/actionLogin", method = RequestMethod.POST)
    public Map<String, Object> actionLogin(@RequestBody Map<String, Object> params, HttpServletRequest request) {
        Map<String, Object> result = new HashMap<>();
        Map<String, Object> user = loginService.login(params);

        if (user == null) {
            result.put("success", false);
            result.put("message", "아이디 또는 비밀번호가 맞지 않습니다.");
            return result;
        }

        // 로그인 전 세션은 버리고 새 세션을 만듭니다. (세션 고정 공격 방지)
        HttpSession oldSession = request.getSession(false);
        if (oldSession != null) {
            oldSession.invalidate();
        }
        HttpSession session = request.getSession(true);
        session.setAttribute(SESS_USER, user);

        result.put("success", true);
        return result;
    }

    /** 로그아웃 */
    @RequestMapping(value = "/login/actionLogout", method = RequestMethod.POST)
    public Map<String, Object> actionLogout(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        return result;
    }

    /** 로그인 사용자 정보 조회 (메인 화면 상단 표시용) */
    @RequestMapping(value = "/login/selectLoginInfo", method = RequestMethod.POST)
    public Map<String, Object> selectLoginInfo(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        Map<String, Object> result = new HashMap<>();
        result.put("user", session == null ? null : session.getAttribute(SESS_USER));
        return result;
    }
}
