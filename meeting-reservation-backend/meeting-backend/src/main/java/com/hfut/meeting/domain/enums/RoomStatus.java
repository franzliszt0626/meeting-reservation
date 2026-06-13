package com.hfut.meeting.domain.enums;

/**
 * 会议室状态（对应 meeting_room.status）。
 */
public enum RoomStatus {
    AVAILABLE(0, "可用"),
    BOOKED(1, "已预定"),
    DISABLED(2, "停用");

    private final int code;
    private final String label;

    RoomStatus(int code, String label) {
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
}
