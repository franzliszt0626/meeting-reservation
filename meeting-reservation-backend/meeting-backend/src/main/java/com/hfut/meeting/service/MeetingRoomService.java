package com.hfut.meeting.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.hfut.meeting.domain.entity.MeetingRoom;
import com.hfut.meeting.dto.RoomDTO;
import com.hfut.meeting.query.RoomQuery;
import com.hfut.meeting.vo.MeetingRoomVO;

import java.util.List;

public interface MeetingRoomService extends IService<MeetingRoom> {
    List<MeetingRoomVO> listRooms(RoomQuery query);

    MeetingRoomVO createRoom(RoomDTO dto);

    MeetingRoomVO updateRoom(Long id, RoomDTO dto);

    void deleteRoom(Long id);
}
