package com.hfut.meeting.domain.enums;

/**
 * 申请审核状态（对应 apply_record.verify_status，以及 verify_record.result）。
 */
public enum ApplyStatus {
    PENDING(0, "待审核"),
    APPROVED(1, "通过"),
    REJECTED(2, "驳回");

    private final int code;
    private final String label;

    ApplyStatus(int code, String label) {
        this.code = code;
        this.label = label;
    }

    public int getCode() {
        return code;
    }

    public String getLabel() {
        return label;
    }

    public boolean codeEquals(Integer value) {
        return value != null && value == code;
    }

    /** 是否为终态（已通过 / 已驳回）。 */
    public static boolean isFinal(Integer code) {
        return APPROVED.codeEquals(code) || REJECTED.codeEquals(code);
    }
}
