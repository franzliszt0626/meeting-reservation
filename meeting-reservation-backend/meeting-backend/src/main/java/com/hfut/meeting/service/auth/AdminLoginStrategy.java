package com.hfut.meeting.service.auth;

import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.hfut.meeting.common.exception.BusinessException;
import com.hfut.meeting.domain.entity.Admin;
import com.hfut.meeting.domain.enums.Role;
import com.hfut.meeting.mapper.AdminMapper;
import com.hfut.meeting.vo.LoginVO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class AdminLoginStrategy implements LoginStrategy {

    private final AdminMapper adminMapper;

    @Override
    public Role supportedRole() {
        return Role.ADMIN;
    }

    @Override
    public LoginVO login(String userId, String password) {
        long adminId;
        try {
            adminId = Long.parseLong(userId);
        } catch (NumberFormatException e) {
            throw new BusinessException("账号或密码错误");
        }
        Admin admin = adminMapper.selectOne(
                Wrappers.<Admin>lambdaQuery().eq(Admin::getAdminId, adminId));
        if (admin == null || !admin.getPassword().equals(password)) {
            throw new BusinessException("账号或密码错误");
        }
        return new LoginVO(String.valueOf(admin.getAdminId()), admin.getName(),
                Role.ADMIN.getCode(), admin.getPhone());
    }
}
