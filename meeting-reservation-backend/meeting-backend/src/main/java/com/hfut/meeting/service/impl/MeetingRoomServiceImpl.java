package com.hfut.meeting.service.impl;

import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.hfut.meeting.common.exception.BusinessException;
import com.hfut.meeting.domain.entity.MeetingRoom;
import com.hfut.meeting.dto.RoomDTO;
import com.hfut.meeting.mapper.MeetingRoomMapper;
import com.hfut.meeting.query.RoomQuery;
import com.hfut.meeting.service.MeetingRoomService;
import com.hfut.meeting.vo.MeetingRoomVO;
import org.springframework.util.StringUtils;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class MeetingRoomServiceImpl extends ServiceImpl<MeetingRoomMapper, MeetingRoom>
        implements MeetingRoomService {

    @Override
    public List<MeetingRoomVO> listRooms(RoomQuery query) {
        var wrapper = Wrappers.<MeetingRoom>lambdaQuery();
        if (query != null && StringUtils.hasText(query.getKeyword())) {
            String kw = query.getKeyword().trim();
            wrapper.and(w -> w.like(MeetingRoom::getName, kw).or().like(MeetingRoom::getLocation, kw));
        }
        if (query != null && query.getStatus() != null) {
            wrapper.eq(MeetingRoom::getStatus, query.getStatus());
        }
        wrapper.orderByAsc(MeetingRoom::getId);
        return list(wrapper).stream().map(MeetingRoomVO::of).collect(Collectors.toList());
    }

    @Override
    public MeetingRoomVO createRoom(RoomDTO dto) {
        MeetingRoom room = new MeetingRoom();
        apply(room, dto);
        save(room);
        return MeetingRoomVO.of(room);
    }

    @Override
    public MeetingRoomVO updateRoom(Long id, RoomDTO dto) {
        MeetingRoom room = getById(id);
        if (room == null) {
            throw new BusinessException("会议室不存在");
        }
        apply(room, dto);
        updateById(room);
        return MeetingRoomVO.of(room);
    }

    @Override
    public void deleteRoom(Long id) {
        if (!removeById(id)) {
            throw new BusinessException("会议室不存在或已删除");
        }
    }

    private void apply(MeetingRoom room, RoomDTO dto) {
        room.setName(dto.getName());
        room.setLocation(dto.getLocation());
        room.setCapacity(dto.getCapacity());
        room.setStatus(dto.getStatus());
        room.setStartAvailableTime(dto.getStartAvailableTime());
        room.setEndAvailableTime(dto.getEndAvailableTime());
    }
}
