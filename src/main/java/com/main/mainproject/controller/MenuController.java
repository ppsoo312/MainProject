package com.main.mainproject.controller;

import java.util.Map;

import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RestController;

import com.main.mainproject.service.MenuService;

import jakarta.annotation.Resource;

@RestController
public class MenuController {

    @Resource(name = "menuService")
    MenuService menuService;

    /** 메뉴 조회: menuLevel=1 이면 대메뉴, menuId 가 있으면 그 아래 메뉴 트리 */
    @RequestMapping(value = "/main/menu/selectMenuList", method = RequestMethod.POST)
    public Map<String, Object> selectMenuList(@RequestBody Map<String, Object> params) {
        return menuService.selectMenuList(params);
    }
}
