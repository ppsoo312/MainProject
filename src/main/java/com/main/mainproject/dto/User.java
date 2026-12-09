package com.main.mainproject.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import lombok.Data;

/** TB_USER 한 행 */
@Data
public class User {
    private String userId;
    private String userPw;
    private String userType;
    private String userName;
    private String nickName;
    private String address;
    private String notiYn;
    private BigDecimal height;
    private BigDecimal weight;
    private LocalDate birthday;
    private String info;
}
