package com.hfut.meeting.security;

import com.hfut.meeting.common.exception.BusinessException;

/**
 * 基于 ThreadLocal 的当前用户上下文。请求级别有效，拦截器负责设置与清理。
 */
public final class UserContext {

    private static final ThreadLocal<CurrentUser> HOLDER = new ThreadLocal<>();

    private UserContext() {
    }

    public static void set(CurrentUser user) {
        HOLDER.set(user);
    }

    public static CurrentUser get() {
        return HOLDER.get();
    }

    public static CurrentUser require() {
        CurrentUser user = HOLDER.get();
        if (user == null) {
            throw new BusinessException("请先登录");
        }
        return user;
    }

    public static void clear() {
        HOLDER.remove();
    }
}
