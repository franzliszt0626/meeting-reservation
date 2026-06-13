package com.hfut.meeting.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.hfut.meeting.domain.entity.ApplyRecord;
import com.hfut.meeting.dto.ApplyDTO;
import com.hfut.meeting.dto.ReviewDTO;
import com.hfut.meeting.vo.ApplyRecordVO;

import java.util.List;

public interface ApplyRecordService extends IService<ApplyRecord> {
    ApplyRecordVO submit(ApplyDTO dto);

    List<ApplyRecordVO> listByBooker(String bookerId);

    List<ApplyRecordVO> listPending();

    void cancel(Long id);

    void review(Long id, ReviewDTO dto);
}
