package com.hfut.meeting.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ReviewDTO {
    /** 1=通过 2=驳回 */
    @NotNull(message = "请选择审核结果")
    private Integer result;

    @NotBlank(message = "请填写审核意见")
    private String description;

    @NotBlank(message = "审核人信息缺失")
    private String approverName;

    private String approverPhone;
}
