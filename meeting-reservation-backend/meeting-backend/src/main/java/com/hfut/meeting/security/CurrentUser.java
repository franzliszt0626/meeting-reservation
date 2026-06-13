package com.hfut.meeting.security;

import com.hfut.meeting.domain.enums.Role;

/**
 * 当前请求的登录用户（由请求头解析得到）。
 */
public record CurrentUser(String userId, Role role) {
}
