package com.hfut.meeting.controller;

import com.hfut.meeting.common.Result;
import com.hfut.meeting.domain.enums.Role;
import com.hfut.meeting.dto.ApplyDTO;
import com.hfut.meeting.security.RequireRole;
import com.hfut.meeting.service.ApplyRecordService;
import com.hfut.meeting.vo.ApplyRecordVO;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/applies")
@RequireRole(Role.STUDENT)
@RequiredArgsConstructor
public class StudentApplyController {

    private final ApplyRecordService applyService;

    @PostMapping
    public Result<ApplyRecordVO> submit(@Valid @RequestBody ApplyDTO dto) {
        return Result.success(applyService.submit(dto));
    }

    @GetMapping
    public Result<List<ApplyRecordVO>> myApplies(@RequestParam String bookerId) {
        return Result.success(applyService.listByBooker(bookerId));
    }

    @DeleteMapping("/{id}")
    public Result<Void> cancel(@PathVariable Long id) {
        applyService.cancel(id);
        return Result.success();
    }
}
