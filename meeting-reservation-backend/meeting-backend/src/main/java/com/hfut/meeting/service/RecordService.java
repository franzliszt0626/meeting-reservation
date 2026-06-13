package com.hfut.meeting.service;

import com.hfut.meeting.vo.BookRecordVO;
import com.hfut.meeting.vo.VerifyRecordVO;

import java.util.List;

public interface RecordService {
    List<BookRecordVO> listBooks();

    List<VerifyRecordVO> listVerifies();
}
