package com.hfut.meeting.domain.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("book_record")
public class BookRecord {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long applyId;
    private Long roomId;
    private String roomName;
    private Long bookerId;
    private String bookerName;
    private String bookReason;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private LocalDateTime createTime;
}
