package com.hfut.meeting.controller;

import com.hfut.meeting.common.Result;
import com.hfut.meeting.domain.enums.Role;
import com.hfut.meeting.dto.ReviewDTO;
import com.hfut.meeting.security.RequireRole;
import com.hfut.meeting.service.ApplyRecordService;
import com.hfut.meeting.vo.ApplyRecordVO;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/applies")
@RequireRole(Role.ADMIN)
@RequiredArgsConstructor
public class AdminApplyController {

    private final ApplyRecordService applyService;

    @GetMapping("/pending")
    public Result<List<ApplyRecordVO>> pending() {
        return Result.success(applyService.listPending());
    }

    @PutMapping("/{id}/review")
    public Result<Void> review(@PathVariable Long id, @Valid @RequestBody ReviewDTO dto) {
        applyService.review(id, dto);
        return Result.success();
    }
}
