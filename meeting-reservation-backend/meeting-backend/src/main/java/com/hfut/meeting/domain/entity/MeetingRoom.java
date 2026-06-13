package com.hfut.meeting.domain.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("meeting_room")
public class MeetingRoom {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String name;
    private String location;
    private Integer capacity;
    /** 0=可用 1=已预定 2=停用 */
    private Integer status;
    private LocalDateTime startAvailableTime;
    private LocalDateTime endAvailableTime;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}
