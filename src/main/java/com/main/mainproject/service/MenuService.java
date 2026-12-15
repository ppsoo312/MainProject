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
     * menuDesc   : 메뉴 소개 글 (왼쪽 아래 소개 영역에 표시)
     */
    private static final List<Map<String, Object>> MENU_LIST = List.of(
        // 1레벨: 대메뉴
        menu("MAIN", null, 1, "기본메뉴", null, 1, null, "일상에서 자주 쓰는 기본 기능을 모아 둔 메뉴입니다."),

        // 2레벨: 메뉴 그룹
        menu("MAIN-02", "MAIN", 2, "생활&건강", null, 1, null, "생활 습관과 건강 기록을 관리합니다."),
        menu("MAIN-03", "MAIN", 2, "취미&여가", null, 2, null, "취미와 여가 시간에 즐기는 기능입니다."),
        menu("MAIN-10", "MAIN", 2, "마이메뉴", null, 10, null, "내 정보와 설정을 관리합니다."),

        // 3레벨: 화면
        menu("MAIN-02-01", "MAIN-02", 3, "건강", "/html/everyday/health.html", 1, "#f2f4f6",
                "키, 몸무게, BMI와 다이어트 진행률을 확인하고 체중을 기록합니다."),
        menu("MAIN-03-01", "MAIN-03", 3, "게임", "/html/freeTime/game.html", 1, "#16161d",
                "게임 기록과 전적을 확인합니다."),
        menu("MAIN-10-01", "MAIN-10", 3, "개인정보", "/html/my/userInfo.html", 1, "#000",
                "이름, 별명, 주소 등 내 개인정보와 프로필을 입력합니다.")
    );

    private static Map<String, Object> menu(String menuId, String parentId, int menuLevel,
                                            String menuName, String linkUrl, int sortOrder, String bgColor,
                                            String menuDesc) {
        Map<String, Object> m = new HashMap<>();
        m.put("menuId", menuId);
        m.put("parentId", parentId);
        m.put("menuLevel", menuLevel);
        m.put("menuName", menuName);
        m.put("linkUrl", linkUrl);
        m.put("sortOrder", sortOrder);
        m.put("bgColor", bgColor);
        m.put("menuDesc", menuDesc);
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
        item.put("menuDesc", m.get("menuDesc"));
        return item;
    }
}
