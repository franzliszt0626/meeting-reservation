package com.hfut.meeting.vo;

import com.hfut.meeting.domain.entity.ApplyRecord;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ApplyRecordVO {
    private Long id;
    private Long roomId;
    private String roomName;
    private String bookerId;
    private String bookerName;
    private String bookerPhone;
    private String bookReason;
    /** 审核状态：对应实体 verifyStatus，前端字段名为 status */
    private Integer status;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
    /** 审核意见（已审核时附带，作为学生侧"通知"）*/
    private String verifyNote;

    public static ApplyRecordVO of(ApplyRecord e, String verifyNote) {
        ApplyRecordVO vo = new ApplyRecordVO();
        vo.setId(e.getId());
        vo.setRoomId(e.getRoomId());
        vo.setRoomName(e.getRoomName());
        vo.setBookerId(e.getBookerId() == null ? null : String.valueOf(e.getBookerId()));
        vo.setBookerName(e.getBookerName());
        vo.setBookerPhone(e.getBookerPhone());
        vo.setBookReason(e.getBookReason());
        vo.setStatus(e.getVerifyStatus());
        vo.setStartTime(e.getStartTime());
        vo.setEndTime(e.getEndTime());
        vo.setCreateTime(e.getCreateTime());
        vo.setUpdateTime(e.getUpdateTime());
        vo.setVerifyNote(verifyNote);
        return vo;
    }
}
