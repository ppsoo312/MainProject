package com.main.mainproject.controller;

import java.util.HashMap;
import java.util.Map;

import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RestController;

import com.main.mainproject.service.GameService;

import jakarta.annotation.Resource;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;

@RestController
public class GameController {

    @Resource(name = "gameService")
    GameService gameService;

    /** 게임 연도 목록 조회 (로그인한 본인, 최신순) */
    @RequestMapping(value = "/main/game/selectGameYearList", method = RequestMethod.POST)
    public Map<String, Object> selectGameYearList(@RequestBody Map<String, Object> map, HttpServletRequest request) {
        Map<String, Object> result = new HashMap<>();
        map.put("userId", getSessionUserId(request));
        result.put("data", gameService.selectGameYearList(map));
        return result;
    }

    /** 게임유저정보 조회 (로그인한 본인, 고른 연도) */
    @RequestMapping(value = "/main/game/selectGameUserInfo", method = RequestMethod.POST)
    public Map<String, Object> selectGameUserInfo(@RequestBody Map<String, Object> map, HttpServletRequest request) {
        Map<String, Object> result = new HashMap<>();
        // 화면에서 온 userId 대신 세션 아이디 사용 (다른 사람 정보 조회 방지)
        map.put("userId", getSessionUserId(request));
        result.put("data", gameService.selectGameUserInfo(map));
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
