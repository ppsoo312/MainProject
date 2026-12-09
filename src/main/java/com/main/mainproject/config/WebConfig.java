package com.main.mainproject.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        // 첫 화면: 메인. 로그인 안 했으면 LoginInterceptor가 로그인 화면으로 보냅니다.
        registry.addViewController("/").setViewName("forward:/html/main.html");
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new LoginInterceptor())
                // 로그인 확인 대상: PC 화면과 PC API
                .addPathPatterns("/", "/html/**", "/main/**")
                // 제외: 로그인 화면, 모바일 화면(오프라인에서도 열려야 함), 모바일 동기화 API
                .excludePathPatterns("/html/login.html", "/html/mobile/**", "/main/syncRecords");
    }
}
