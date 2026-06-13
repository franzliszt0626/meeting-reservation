package com.hfut.meeting.domain.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("apply_record")
public class ApplyRecord {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long roomId;
    private String roomName;
    private Long bookerId;
    private String bookerName;
    private String bookerPhone;
    private String bookReason;
    /** 0=待审核 1=通过 2=驳回 */
    private Integer verifyStatus;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}
