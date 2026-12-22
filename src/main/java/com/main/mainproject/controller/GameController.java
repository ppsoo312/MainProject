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

    /** RPG 캐릭터 목록 조회 (로그인한 본인) */
    @RequestMapping(value = "/main/game/selectCharacterList", method = RequestMethod.POST)
    public Map<String, Object> selectCharacterList(@RequestBody Map<String, Object> map, HttpServletRequest request) {
        Map<String, Object> result = new HashMap<>();
        // 화면에서 온 userId 대신 세션 아이디 사용 (다른 사람 정보 조회 방지)
        map.put("userId", getSessionUserId(request));
        result.put("data", gameService.selectCharacterList(map));
        return result;
    }

    /** 고른 캐릭터의 정보 + 장착 장비 조회 (로그인한 본인의 캐릭터만) */
    @RequestMapping(value = "/main/game/selectCharacterDetail", method = RequestMethod.POST)
    public Map<String, Object> selectCharacterDetail(@RequestBody Map<String, Object> map, HttpServletRequest request) {
        Map<String, Object> result = new HashMap<>();
        map.put("userId", getSessionUserId(request));
        result.put("data", gameService.selectCharacterDetail(map));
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
