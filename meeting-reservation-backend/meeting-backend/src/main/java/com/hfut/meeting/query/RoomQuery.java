package com.hfut.meeting.query;

import lombok.Data;

/**
 * 会议室查询对象：按名称/位置关键词与状态过滤。
 */
@Data
public class RoomQuery {
    private String keyword;
    private Integer status;
}
