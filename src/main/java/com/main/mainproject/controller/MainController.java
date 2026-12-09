package com.main.mainproject.controller;

import java.util.Map;

import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RestController;

import com.main.mainproject.service.MainService;

import jakarta.annotation.Resource;

@RestController
public class MainController {

    @Resource(name = "mainService")
    MainService mainService;

    @RequestMapping(value = "/main/selectButton", method = RequestMethod.POST)
    public Map<String, Object> selectButton(@RequestBody Map<String, Object> params) {
        return mainService.selectButton(params);
    }

    /** 모바일 동기화: 미전송 기록을 받아 저장하고, 서버 전체 기록을 돌려줌 */
    @RequestMapping(value = "/main/syncRecords", method = RequestMethod.POST)
    public Map<String, Object> syncRecords(@RequestBody Map<String, Object> params) {
        return mainService.syncRecords(params);
    }
}
