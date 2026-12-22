package com.main.mainproject.service;

import java.util.ArrayList;
import java.util.HashMap;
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
     * 로그인 유저의 RPG 캐릭터 목록.
     * map의 "userId"는 세션 아이디로 채워서 넘길 것. 아이디가 없으면 빈 목록.
     */
    public List<Map<String, Object>> selectCharacterList(Map<String, Object> map) {
        if (map.get("userId") == null) {
            return new ArrayList<>();
        }
        return gameMapper.selectCharacterList(map);
    }

    /**
     * 캐릭터 상세: "info"(이름/레벨/종족/총 공격력/방어력) + "equipList"(슬롯별 장착 장비).
     * map의 "userId"는 세션 아이디, "playerCharacterId"는 화면에서 고른 캐릭터.
     * 내 캐릭터가 아니거나 없으면 null.
     */
    public Map<String, Object> selectCharacterDetail(Map<String, Object> map) {
        Object id = map.get("playerCharacterId");
        if (map.get("userId") == null || id == null || id.toString().isEmpty()) {
            return null;
        }
        Map<String, Object> info = gameMapper.selectCharacterInfo(map);
        if (info == null) {
            return null;
        }
        Map<String, Object> detail = new HashMap<>();
        detail.put("info", info);
        detail.put("equipList", gameMapper.selectCharacterEquipList(map));
        return detail;
    }
}
