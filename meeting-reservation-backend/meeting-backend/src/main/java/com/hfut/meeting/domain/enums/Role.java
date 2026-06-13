package com.hfut.meeting.domain.enums;

/**
 * 系统角色。登录时按角色决定查询哪张账号表。
 */
public enum Role {
    STUDENT(0, "学生"),
    ADMIN(1, "教务老师");

    private final int code;
    private final String label;

    Role(int code, String label) {
        this.code = code;
        this.label = label;
    }

    public int getCode() {
        return code;
    }

    public String getLabel() {
        return label;
    }

    public static Role fromCode(Integer code) {
        if (code != null) {
            for (Role r : values()) {
                if (r.code == code) {
                    return r;
                }
            }
        }
        throw new IllegalArgumentException("非法的角色编码：" + code);
    }

    public boolean codeEquals(Integer value) {
        return value != null && value == code;
    }
}
