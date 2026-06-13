package com.hfut.meeting.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.hfut.meeting.domain.entity.Student;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface StudentMapper extends BaseMapper<Student> {
}
