package com.main.mainproject.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.stereotype.Service;

@Service("mainService")
public class MainService {

    /*
     * 임시 저장소: MSSQL을 연결하기 전까지 서버 메모리에 보관합니다.
     * 서버를 끄면 사라집니다. DB 연결 후 Mapper 호출로 바꿀 부분입니다.
     */
    private final Map<String, Map<String, Object>> tempRecords = new ConcurrentHashMap<>();

    public Map<String, Object> selectButton(Map<String, Object> params) {
        Map<String, Object> result = new HashMap<>();
        result.put("message", "서버에서 보낸 응답입니다");
        result.put("time", LocalDateTime.now().toString());
        result.put("received", params);   // 화면에서 보낸 값을 그대로 돌려줌 (확인용)
        return result;
    }

    @SuppressWarnings("unchecked")
    public Map<String, Object> syncRecords(Map<String, Object> params) {
        Object recordsObj = params.get("records");
        List<Map<String, Object>> records = (recordsObj instanceof List)
                ? (List<Map<String, Object>>) recordsObj
                : List.of();

        int savedCount = 0;
        for (Map<String, Object> r : records) {
            Object id = r.get("id");
            if (id == null) {
                continue;
            }
            // 필요한 항목만 골라서 저장
            Map<String, Object> record = new HashMap<>();
            record.put("id", id.toString());
            record.put("content", r.get("content"));
            record.put("createdAt", r.get("createdAt"));

            // 같은 id가 이미 있으면 건너뜀 (두 번 보내도 중복 저장 안 됨)
            if (tempRecords.putIfAbsent(id.toString(), record) == null) {
                savedCount++;
            }
        }

        Map<String, Object> result = new HashMap<>();
        result.put("savedCount", savedCount);
        result.put("records", new ArrayList<>(tempRecords.values()));
        return result;
    }
}
