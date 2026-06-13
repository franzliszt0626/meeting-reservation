package com.hfut.meeting.service.impl;

import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.hfut.meeting.domain.entity.BookRecord;
import com.hfut.meeting.domain.entity.VerifyRecord;
import com.hfut.meeting.mapper.BookRecordMapper;
import com.hfut.meeting.mapper.VerifyRecordMapper;
import com.hfut.meeting.service.RecordService;
import com.hfut.meeting.vo.BookRecordVO;
import com.hfut.meeting.vo.VerifyRecordVO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RecordServiceImpl implements RecordService {

    private final BookRecordMapper bookRecordMapper;
    private final VerifyRecordMapper verifyRecordMapper;

    @Override
    public List<BookRecordVO> listBooks() {
        return bookRecordMapper.selectList(
                        Wrappers.<BookRecord>lambdaQuery().orderByDesc(BookRecord::getId))
                .stream().map(BookRecordVO::of).collect(Collectors.toList());
    }

    @Override
    public List<VerifyRecordVO> listVerifies() {
        return verifyRecordMapper.selectList(
                        Wrappers.<VerifyRecord>lambdaQuery().orderByDesc(VerifyRecord::getId))
                .stream().map(VerifyRecordVO::of).collect(Collectors.toList());
    }
}
