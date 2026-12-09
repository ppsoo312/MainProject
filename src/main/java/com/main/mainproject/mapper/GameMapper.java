package com.main.mainproject.mapper;

import java.util.List;
import java.util.Map;

import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface GameMapper {

    /** 게임 연도 목록 조회 (map의 "userId"). 최신 연도가 먼저 */
    List<Map<String, Object>> selectGameYearList(Map<String, Object> map);

    /** 게임 유저 정보 조회 (map의 "userId", "yearDate"). 없으면 null */
    Map<String, Object> selectGameUserInfo(Map<String, Object> map);
}
