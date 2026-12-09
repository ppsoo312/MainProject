package com.main.mainproject.mapper;

import java.util.Map;

import org.apache.ibatis.annotations.Mapper;

import com.main.mainproject.dto.User;

@Mapper
public interface UserMapper {

    /** 아이디(map의 "userId")로 사용자 한 명 조회 (없으면 null) */
    User selectUser(Map<String, Object> map);

    /** 개인정보/프로필 수정 (아이디, 비밀번호, 구분은 바꾸지 않음). 바뀐 행 수를 돌려줌 */
    int updateUserInfo(Map<String, Object> map);
}
