package com.hfut.meeting.vo;

import com.hfut.meeting.domain.entity.VerifyRecord;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class VerifyRecordVO {
    private Long id;
    private Long applyId;
    private String approverName;
    private String approverPhone;
    /** 1=通过 2=驳回 */
    private Integer result;
    private String description;
    private String bookerName;
    private String roomName;
    private LocalDateTime createTime;

    public static VerifyRecordVO of(VerifyRecord e) {
        VerifyRecordVO vo = new VerifyRecordVO();
        vo.setId(e.getId());
        vo.setApplyId(e.getApplyId());
        vo.setApproverName(e.getApproverName());
        vo.setApproverPhone(e.getApproverPhone());
        vo.setResult(e.getResult());
        vo.setDescription(e.getDescription());
        vo.setBookerName(e.getBookerName());
        vo.setRoomName(e.getRoomName());
        vo.setCreateTime(e.getCreateTime());
        return vo;
    }
}
