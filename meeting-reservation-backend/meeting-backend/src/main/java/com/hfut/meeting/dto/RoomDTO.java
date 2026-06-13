package com.hfut.meeting.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class RoomDTO {
    @NotBlank(message = "请输入会议室名称")
    private String name;

    @NotBlank(message = "请输入位置")
    private String location;

    @NotNull(message = "请输入容量")
    private Integer capacity;

    @NotNull(message = "请选择状态")
    private Integer status;

    @NotNull(message = "请选择开放起始时间")
    private LocalDateTime startAvailableTime;

    @NotNull(message = "请选择开放结束时间")
    private LocalDateTime endAvailableTime;
}
