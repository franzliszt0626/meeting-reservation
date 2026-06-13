package com.hfut.meeting.common.exception;

import com.hfut.meeting.common.Result;
import lombok.extern.slf4j.Slf4j;
import org.springframework.validation.BindException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * 全局异常处理：统一以 HTTP 200 + Result 返回，便于前端读取 code 与 msg。
 */
@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(BusinessException.class)
    public Result<Void> handleBusiness(BusinessException e) {
        return Result.error(e.getMessage());
    }

    /** @Valid @RequestBody 校验失败 */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public Result<Void> handleBodyInvalid(MethodArgumentNotValidException e) {
        FieldError fieldError = e.getBindingResult().getFieldError();
        return Result.error(fieldError != null ? fieldError.getDefaultMessage() : "参数校验失败");
    }

    /** 查询参数 / 表单绑定校验失败 */
    @ExceptionHandler(BindException.class)
    public Result<Void> handleBindInvalid(BindException e) {
        FieldError fieldError = e.getFieldError();
        return Result.error(fieldError != null ? fieldError.getDefaultMessage() : "参数校验失败");
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public Result<Void> handleIllegalArgument(IllegalArgumentException e) {
        return Result.error(e.getMessage());
    }

    @ExceptionHandler(Exception.class)
    public Result<Void> handleOthers(Exception e) {
        log.error("系统异常", e);
        return Result.error("系统繁忙，请稍后再试");
    }
}
