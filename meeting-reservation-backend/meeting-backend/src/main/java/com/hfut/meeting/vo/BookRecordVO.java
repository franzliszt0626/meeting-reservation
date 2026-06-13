package com.hfut.meeting.vo;

import com.hfut.meeting.domain.entity.BookRecord;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class BookRecordVO {
    private Long id;
    private Long roomId;
    private String roomName;
    private String bookerId;
    private String bookerName;
    private String bookReason;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private LocalDateTime createTime;

    public static BookRecordVO of(BookRecord e) {
        BookRecordVO vo = new BookRecordVO();
        vo.setId(e.getId());
        vo.setRoomId(e.getRoomId());
        vo.setRoomName(e.getRoomName());
        vo.setBookerId(e.getBookerId() == null ? null : String.valueOf(e.getBookerId()));
        vo.setBookerName(e.getBookerName());
        vo.setBookReason(e.getBookReason());
        vo.setStartTime(e.getStartTime());
        vo.setEndTime(e.getEndTime());
        vo.setCreateTime(e.getCreateTime());
        return vo;
    }
}
