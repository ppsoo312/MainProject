package com.main.mainproject.service;

import java.util.HashMap;
import java.util.Map;

import org.springframework.stereotype.Service;

import com.main.mainproject.dto.User;
import com.main.mainproject.mapper.UserMapper;

import jakarta.annotation.Resource;

@Service("loginService")
public class LoginService {

    @Resource(name = "userMapper")
    UserMapper userMapper;

    /**
     * 아이디, 비밀번호 확인 (TB_USER 조회)
     * 맞으면 세션에 담을 사용자 정보를, 틀리면 null을 돌려줍니다.
     * 주의: 비밀번호는 지금 평문 비교입니다. 나중에 BCrypt 등으로 바꿀 것.
     */
    public Map<String, Object> login(Map<String, Object> params) {
        String userId = params.get("userId") == null ? "" : params.get("userId").toString();
        String userPw = params.get("userPw") == null ? "" : params.get("userPw").toString();

        Map<String, Object> map = new HashMap<>();
        map.put("userId", userId);
        User dbUser = userMapper.selectUser(map);
        if (dbUser == null || !dbUser.getUserPw().equals(userPw)) {
            return null;
        }

        // 세션에는 비밀번호를 넣지 않습니다.
        Map<String, Object> user = new HashMap<>();
        user.put("userId", dbUser.getUserId());
        user.put("userName", dbUser.getUserName());
        user.put("userType", dbUser.getUserType());
        return user;
    }
}
