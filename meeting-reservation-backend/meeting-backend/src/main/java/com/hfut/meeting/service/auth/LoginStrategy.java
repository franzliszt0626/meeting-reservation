package com.hfut.meeting.service.auth;

import com.hfut.meeting.domain.enums.Role;
import com.hfut.meeting.vo.LoginVO;

/**
 * 登录策略：不同角色查不同账号表。新增角色只需新增一个实现。
 */
public interface LoginStrategy {

    /** 该策略支持的角色 */
    Role supportedRole();

    /** 校验账号密码，成功返回登录信息，失败抛业务异常 */
    LoginVO login(String userId, String password);
}
