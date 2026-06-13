package com.hfut.meeting.controller;

import com.hfut.meeting.common.Result;
import com.hfut.meeting.domain.enums.Role;
import com.hfut.meeting.security.RequireRole;
import com.hfut.meeting.service.RecordService;
import com.hfut.meeting.vo.BookRecordVO;
import com.hfut.meeting.vo.VerifyRecordVO;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequireRole(Role.ADMIN)
public class RecordController {

    private final RecordService recordService;

    @GetMapping("/books")
    public Result<List<BookRecordVO>> books() {
        return Result.success(recordService.listBooks());
    }

    @GetMapping("/verifies")
    public Result<List<VerifyRecordVO>> verifies() {
        return Result.success(recordService.listVerifies());
    }
}
