package com.hfut.meeting.common.exception;

/**
 * 业务异常：携带面向用户的可读信息，由全局处理器转成统一响应。
 */
public class BusinessException extends RuntimeException {

    public BusinessException(String message) {
        super(message);
    }
}
