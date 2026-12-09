package com.main.mainproject.config;

import org.springframework.web.servlet.HandlerInterceptor;

import com.main.mainproject.controller.LoginController;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

/**
 * 로그인 확인
 * 요청이 Controller나 화면 파일에 닿기 전에 실행됩니다.
 * - 로그인 안 한 상태로 화면(/html/...)을 열면 로그인 화면으로 보냅니다.
 * - 로그인 안 한 상태로 API를 호출하면 401을 돌려줍니다. (common.js가 받아서 로그인 화면으로 보냄)
 */
public class LoginInterceptor implements HandlerInterceptor {

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        HttpSession session = request.getSession(false);
        if (session != null && session.getAttribute(LoginController.SESS_USER) != null) {
            return true;   // 로그인 상태: 통과
        }

        String uri = request.getRequestURI();
        if (uri.startsWith("/html/") || "/".equals(uri)) {
            response.sendRedirect("/html/login.html");
        } else {
            response.sendError(HttpServletResponse.SC_UNAUTHORIZED);
        }
        return false;      // 여기서 멈춤: Controller, 화면 파일까지 가지 않음
    }
}
