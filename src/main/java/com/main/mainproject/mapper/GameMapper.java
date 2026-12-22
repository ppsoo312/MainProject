package com.main.mainproject.mapper;

import java.util.List;
import java.util.Map;

import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface GameMapper {

    /** 로그인 유저의 RPG 캐릭터 목록 (map의 "userId") */
    List<Map<String, Object>> selectCharacterList(Map<String, Object> map);

    /** 캐릭터 정보: 이름, 레벨, 종족, 총 공격력/방어력 (map의 "userId", "playerCharacterId"). 없으면 null */
    Map<String, Object> selectCharacterInfo(Map<String, Object> map);

    /** 슬롯별 장착 장비 (map의 "userId", "playerCharacterId"). 비어 있는 슬롯은 itemName이 null */
    List<Map<String, Object>> selectCharacterEquipList(Map<String, Object> map);
}
