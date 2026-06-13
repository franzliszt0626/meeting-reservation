package com.hfut.meeting.service.auth;

import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.hfut.meeting.common.exception.BusinessException;
import com.hfut.meeting.domain.entity.Student;
import com.hfut.meeting.domain.enums.Role;
import com.hfut.meeting.mapper.StudentMapper;
import com.hfut.meeting.vo.LoginVO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class StudentLoginStrategy implements LoginStrategy {

    private final StudentMapper studentMapper;

    @Override
    public Role supportedRole() {
        return Role.STUDENT;
    }

    @Override
    public LoginVO login(String userId, String password) {
        long studentId;
        try {
            studentId = Long.parseLong(userId);
        } catch (NumberFormatException e) {
            throw new BusinessException("账号或密码错误");
        }
        Student student = studentMapper.selectOne(
                Wrappers.<Student>lambdaQuery().eq(Student::getStudentId, studentId));
        if (student == null || !student.getPassword().equals(password)) {
            throw new BusinessException("账号或密码错误");
        }
        return new LoginVO(String.valueOf(student.getStudentId()), student.getName(),
                Role.STUDENT.getCode(), student.getPhone());
    }
}
