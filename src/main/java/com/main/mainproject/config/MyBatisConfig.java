package com.main.mainproject.config;

import java.util.Map;

import org.apache.ibatis.reflection.MetaObject;
import org.apache.ibatis.reflection.wrapper.MapWrapper;
import org.apache.ibatis.reflection.wrapper.ObjectWrapper;
import org.apache.ibatis.reflection.wrapper.ObjectWrapperFactory;
import org.mybatis.spring.boot.autoconfigure.ConfigurationCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * MyBatis 공통 설정
 *
 * 쿼리 결과를 Map으로 받을 때, 컬럼 이름을 자동으로 camelCase 키로 바꿔 줍니다.
 *   USER_ID → userId, NICK_NAME → nickName, YEAR_DATE → yearDate
 * 그래서 XML에서는 별칭(AS) 없이 컬럼 이름 그대로 SELECT 하면 됩니다.
 * (mapUnderscoreToCamelCase 설정은 DTO에만 적용되고 Map 키에는 적용되지 않아서 따로 처리합니다.)
 */
@Configuration
public class MyBatisConfig {

    @Bean
    public ConfigurationCustomizer camelCaseMapKeyCustomizer() {
        return configuration -> configuration.setObjectWrapperFactory(new CamelCaseMapWrapperFactory());
    }

    /** Map 결과일 때만 아래 CamelCaseMapWrapper를 쓰게 함 */
    static class CamelCaseMapWrapperFactory implements ObjectWrapperFactory {

        @Override
        public boolean hasWrapperFor(Object object) {
            return object instanceof Map;
        }

        @Override
        @SuppressWarnings("unchecked")
        public ObjectWrapper getWrapperFor(MetaObject metaObject, Object object) {
            return new CamelCaseMapWrapper(metaObject, (Map<String, Object>) object);
        }
    }

    /** 컬럼 이름을 Map 키로 넣기 전에 camelCase로 바꾸는 Map 래퍼 */
    static class CamelCaseMapWrapper extends MapWrapper {

        CamelCaseMapWrapper(MetaObject metaObject, Map<String, Object> map) {
            super(metaObject, map);
        }

        @Override
        public String findProperty(String name, boolean useCamelCaseMapping) {
            return useCamelCaseMapping ? toCamelCase(name) : name;
        }

        /**
         * 밑줄이 있거나 전부 대문자인 이름만 바꿉니다. (이미 camelCase인 별칭 userId 등은 그대로 둠)
         * USER_ID → userId, COUNT → count, userId → userId
         */
        private String toCamelCase(String name) {
            if (name == null || !(name.indexOf('_') >= 0 || name.equals(name.toUpperCase()))) {
                return name;
            }
            StringBuilder sb = new StringBuilder();
            boolean upperNext = false;
            for (char c : name.toLowerCase().toCharArray()) {
                if (c == '_') {
                    upperNext = true;
                } else {
                    sb.append(upperNext ? Character.toUpperCase(c) : c);
                    upperNext = false;
                }
            }
            return sb.toString();
        }
    }
}
