package com.hfut.meeting.vo;

import com.hfut.meeting.domain.entity.MeetingRoom;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class MeetingRoomVO {
    private Long id;
    private String name;
    private String location;
    private Integer capacity;
    private Integer status;
    private LocalDateTime startAvailableTime;
    private LocalDateTime endAvailableTime;

    public static MeetingRoomVO of(MeetingRoom e) {
        MeetingRoomVO vo = new MeetingRoomVO();
        vo.setId(e.getId());
        vo.setName(e.getName());
        vo.setLocation(e.getLocation());
        vo.setCapacity(e.getCapacity());
        vo.setStatus(e.getStatus());
        vo.setStartAvailableTime(e.getStartAvailableTime());
        vo.setEndAvailableTime(e.getEndAvailableTime());
        return vo;
    }
}
