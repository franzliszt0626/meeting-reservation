package com.hfut.meeting.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ApplyDTO {
    @NotNull(message = "请选择会议室")
    private Long roomId;

    @NotBlank(message = "会议室名称缺失")
    private String roomName;

    @NotBlank(message = "预定人信息缺失")
    private String bookerId;

    @NotBlank(message = "预定人姓名缺失")
    private String bookerName;

    @NotBlank(message = "请填写联系电话")
    private String bookerPhone;

    @NotBlank(message = "请填写预定事由")
    private String bookReason;

    @NotNull(message = "请选择开始时间")
    private LocalDateTime startTime;

    @NotNull(message = "请选择结束时间")
    private LocalDateTime endTime;
}
