package com.hfut.meeting.vo;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LoginVO {
    private String userId;
    private String name;
    /** 0=学生 1=教务老师 */
    private Integer role;
    private String phone;
}
