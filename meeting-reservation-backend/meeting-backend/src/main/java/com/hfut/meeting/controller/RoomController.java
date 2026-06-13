package com.hfut.meeting.controller;

import com.hfut.meeting.common.Result;
import com.hfut.meeting.domain.enums.Role;
import com.hfut.meeting.dto.RoomDTO;
import com.hfut.meeting.query.RoomQuery;
import com.hfut.meeting.security.RequireRole;
import com.hfut.meeting.service.MeetingRoomService;
import com.hfut.meeting.vo.MeetingRoomVO;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/rooms")
@RequiredArgsConstructor
public class RoomController {

    private final MeetingRoomService roomService;

    /** 学生与教务均可查看 */
    @GetMapping
    public Result<List<MeetingRoomVO>> list(RoomQuery query) {
        return Result.success(roomService.listRooms(query));
    }

    @PostMapping
    @RequireRole(Role.ADMIN)
    public Result<MeetingRoomVO> create(@Valid @RequestBody RoomDTO dto) {
        return Result.success(roomService.createRoom(dto));
    }

    @PutMapping("/{id}")
    @RequireRole(Role.ADMIN)
    public Result<MeetingRoomVO> update(@PathVariable Long id, @Valid @RequestBody RoomDTO dto) {
        return Result.success(roomService.updateRoom(id, dto));
    }

    @DeleteMapping("/{id}")
    @RequireRole(Role.ADMIN)
    public Result<Void> delete(@PathVariable Long id) {
        roomService.deleteRoom(id);
        return Result.success();
    }
}
