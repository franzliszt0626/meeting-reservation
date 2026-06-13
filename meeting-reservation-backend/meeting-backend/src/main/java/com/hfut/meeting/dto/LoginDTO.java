package com.hfut.meeting.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class LoginDTO {
    @NotBlank(message = "请输入账号")
    private String userId;

    @NotBlank(message = "请输入密码")
    private String password;

    @NotNull(message = "请选择角色")
    private Integer role;
}
