package com.main.mainproject.service;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

import org.springframework.stereotype.Service;

import com.main.mainproject.dto.User;
import com.main.mainproject.mapper.UserMapper;

import jakarta.annotation.Resource;

@Service("userService")
public class UserService {

    @Resource(name = "userMapper")
    UserMapper userMapper;

    /**
     * 개인정보 조회. 비밀번호는 화면으로 보내지 않습니다.
     * 사용자가 없으면 null.
     */
    public Map<String, Object> selectUserInfo(Map<String, Object> map) {
        User u = userMapper.selectUser(map);
        if (u == null) {
            return null;
        }
        Map<String, Object> info = new HashMap<>();
        info.put("userId", u.getUserId());
        info.put("userName", u.getUserName());
        info.put("nickName", u.getNickName());
        info.put("address", u.getAddress());
        info.put("notiYn", u.getNotiYn());
        info.put("height", u.getHeight());
        info.put("weight", u.getWeight());
        info.put("birthday", u.getBirthday() == null ? null : u.getBirthday().toString());   // YYYY-MM-DD
        info.put("info", u.getInfo());
        return info;
    }

    /**
     * 개인정보 수정. 잘못된 값이면 메시지를, 정상이면 null을 돌려줍니다.
     * map의 "userId"는 반드시 세션의 아이디로 채워서 넘길 것 (화면에서 받은 값 사용 금지).
     */
    public String updateUserInfo(Map<String, Object> map) {
        String userName = str(map, "userName");
        if (userName == null || userName.length() > 20) {
            return "이름은 1~20자로 입력하세요.";
        }
        if (tooLong(map, "nickName", 20)) {
            return "별명은 20자 이내로 입력하세요.";
        }
        if (tooLong(map, "address", 100)) {
            return "주소는 100자 이내로 입력하세요.";
        }
        String notiYn = str(map, "notiYn");
        if (!"Y".equals(notiYn) && !"N".equals(notiYn)) {
            return "알림여부는 Y 또는 N 이어야 합니다.";
        }
        if (tooLong(map, "info", 50)) {
            return "한줄 소개는 50자 이내로 입력하세요.";
        }
        if (outOfRange(map, "height", 300)) {
            return "키는 0~300 사이로 입력하세요.";
        }
        if (outOfRange(map, "weight", 500)) {
            return "몸무게는 0~500 사이로 입력하세요.";
        }

        map.put("userName", userName);   // 앞뒤 공백 지운 값으로 저장
        userMapper.updateUserInfo(map);
        return null;
    }

    /** map 값을 앞뒤 공백 지운 문자열로. 없거나 비었으면 null */
    private String str(Map<String, Object> map, String key) {
        Object v = map.get(key);
        if (v == null) {
            return null;
        }
        String s = v.toString().trim();
        return s.isEmpty() ? null : s;
    }

    private boolean tooLong(Map<String, Object> map, String key, int max) {
        String s = str(map, key);
        return s != null && s.length() > max;
    }

    /** 값이 있으면 숫자이고 0 이상 max 이하여야 함 (비어 있는 것은 허용) */
    private boolean outOfRange(Map<String, Object> map, String key, int max) {
        String s = str(map, key);
        if (s == null) {
            return false;
        }
        try {
            BigDecimal v = new BigDecimal(s);
            return v.signum() < 0 || v.compareTo(BigDecimal.valueOf(max)) > 0;
        } catch (NumberFormatException e) {
            return true;   // 숫자가 아님
        }
    }
}
