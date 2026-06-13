package com.hfut.meeting.domain.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("verify_record")
public class VerifyRecord {
    @TableId(type = IdType.AUTO)
    private Long id;
    /** 对应的申请 id（一对一）*/
    private Long applyId;
    private String approverName;
    private String approverPhone;
    /** 1=通过 2=驳回 */
    private Integer result;
    private String description;
    private String bookerName;
    private String roomName;
    private LocalDateTime createTime;
}
