package com.main.mainproject.service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

@Service("menuService")
public class MenuService {

    /*
     * 메뉴 목록 (DB 연결 전 임시)
     * 나중에 메뉴 테이블을 만들면 이 목록 대신 Mapper로 조회합니다. 항목 이름은 테이블 컬럼과 맞춥니다.
     *
     * menuId     : 메뉴 ID
     * parentId   : 상위 메뉴 ID (1레벨은 null)
     * menuLevel  : 1 = 대메뉴, 2 = 메뉴 그룹, 3 = 화면
     * menuName   : 메뉴 이름
     * linkUrl    : 화면 주소 (3레벨만 있음)
     * sortOrder  : 같은 레벨 안에서의 순서
     * bgColor    : 화면이 열리기 전에 미리 칠해 둘 바탕색 (3레벨만 의미 있음, null이면 흰색)
     *              그 화면의 실제 바탕색과 같게 적으면 탭을 열 때 흰색이 번쩍이지 않습니다.
     */
    private static final List<Map<String, Object>> MENU_LIST = List.of(
        // 1레벨: 대메뉴
        menu("MAIN", null, 1, "기본메뉴", null, 1, null),

        // 2레벨: 메뉴 그룹
        menu("MAIN-02", "MAIN", 2, "생활&건강", null, 1, null),
        menu("MAIN-03", "MAIN", 2, "취미&여가", null, 2, null),
        menu("MAIN-10", "MAIN", 2, "마이메뉴", null, 10, null),

        // 3레벨: 화면
        menu("MAIN-02-01", "MAIN-02", 3, "건강", "/html/everyday/health.html", 1, "#f2f4f6"),
        menu("MAIN-03-01", "MAIN-03", 3, "게임", "/html/freeTime/game.html", 1, "#16161d"),
        menu("MAIN-10-01", "MAIN-10", 3, "개인정보", "/html/my/userInfo.html", 1, "#000")
    );

    private static Map<String, Object> menu(String menuId, String parentId, int menuLevel,
                                            String menuName, String linkUrl, int sortOrder, String bgColor) {
        Map<String, Object> m = new HashMap<>();
        m.put("menuId", menuId);
        m.put("parentId", parentId);
        m.put("menuLevel", menuLevel);
        m.put("menuName", menuName);
        m.put("linkUrl", linkUrl);
        m.put("sortOrder", sortOrder);
        m.put("bgColor", bgColor);
        return m;
    }

    /**
     * 메뉴 조회
     * - params.menuLevel = 1 : 대메뉴 목록
     * - params.menuId = 대메뉴 ID : 그 대메뉴 아래 메뉴 트리 (그룹 + 화면)
     */
    public Map<String, Object> selectMenuList(Map<String, Object> params) {
        Object menuLevel = params.get("menuLevel");
        Object menuId = params.get("menuId");

        List<Map<String, Object>> data;
        if (menuLevel != null && "1".equals(menuLevel.toString())) {
            data = new ArrayList<>();
            for (Map<String, Object> m : sortedChildren(null)) {
                data.add(toItem(m));
            }
        } else if (menuId != null) {
            data = buildTree(menuId.toString());
        } else {
            data = new ArrayList<>();
        }

        Map<String, Object> result = new HashMap<>();
        result.put("data", data);
        return result;
    }

    /** parentId 아래 메뉴를 순서대로, 하위 메뉴는 items에 담아 트리로 만듭니다. */
    private List<Map<String, Object>> buildTree(String parentId) {
        List<Map<String, Object>> tree = new ArrayList<>();
        for (Map<String, Object> m : sortedChildren(parentId)) {
            Map<String, Object> item = toItem(m);
            List<Map<String, Object>> children = buildTree((String) m.get("menuId"));
            if (!children.isEmpty()) {
                item.put("items", children);
            }
            tree.add(item);
        }
        return tree;
    }

    private List<Map<String, Object>> sortedChildren(String parentId) {
        List<Map<String, Object>> list = new ArrayList<>();
        for (Map<String, Object> m : MENU_LIST) {
            Object p = m.get("parentId");
            boolean match = (parentId == null) ? (p == null) : parentId.equals(p);
            if (match) {
                list.add(m);
            }
        }
        list.sort(Comparator.comparingInt(m -> (Integer) m.get("sortOrder")));
        return list;
    }

    /** 화면에 보낼 항목만 골라 담습니다. */
    private Map<String, Object> toItem(Map<String, Object> m) {
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("menuId", m.get("menuId"));
        item.put("menuName", m.get("menuName"));
        item.put("menuLevel", m.get("menuLevel"));
        item.put("linkUrl", m.get("linkUrl"));
        item.put("bgColor", m.get("bgColor"));
        return item;
    }
}
