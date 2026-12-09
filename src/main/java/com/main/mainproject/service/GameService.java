package com.main.mainproject.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

import com.main.mainproject.mapper.GameMapper;

import jakarta.annotation.Resource;

@Service("gameService")
public class GameService {

    @Resource(name = "gameMapper")
    GameMapper gameMapper;

    /**
     * 게임 연도 목록 조회 (최신순).
     * map의 "userId"는 세션 아이디로 채워서 넘길 것. 아이디가 없으면 빈 목록.
     */
    public List<Map<String, Object>> selectGameYearList(Map<String, Object> map) {
        if (map.get("userId") == null) {
            return new ArrayList<>();
        }
        return gameMapper.selectGameYearList(map);
    }

    /**
     * 게임 유저 정보 조회 (TB_CARD_GAME_USER + TB_USER의 별명).
     * map의 "userId"는 세션 아이디, "yearDate"는 화면에서 고른 연도.
     * 아이디나 연도가 없거나 게임 정보가 없으면 null.
     */
    public Map<String, Object> selectGameUserInfo(Map<String, Object> map) {
        if (map.get("userId") == null || map.get("yearDate") == null) {
            return null;
        }
        return gameMapper.selectGameUserInfo(map);
    }
}
