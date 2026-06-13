package com.hfut.meeting.service.auth;

import com.hfut.meeting.common.exception.BusinessException;
import com.hfut.meeting.domain.enums.Role;
import org.springframework.stereotype.Component;

import java.util.EnumMap;
import java.util.List;
import java.util.Map;

/**
 * 策略工厂：启动时收集所有 LoginStrategy，按角色建立索引。
 */
@Component
public class LoginStrategyFactory {

    private final Map<Role, LoginStrategy> registry = new EnumMap<>(Role.class);

    public LoginStrategyFactory(List<LoginStrategy> strategies) {
        for (LoginStrategy strategy : strategies) {
            registry.put(strategy.supportedRole(), strategy);
        }
    }

    public LoginStrategy resolve(Role role) {
        LoginStrategy strategy = registry.get(role);
        if (strategy == null) {
            throw new BusinessException("不支持的登录角色");
        }
        return strategy;
    }
}
