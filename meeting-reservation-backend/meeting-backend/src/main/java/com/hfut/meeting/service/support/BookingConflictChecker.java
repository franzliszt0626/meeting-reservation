package com.hfut.meeting.service.support;

import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.hfut.meeting.domain.entity.BookRecord;
import com.hfut.meeting.mapper.BookRecordMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

/**
 * 时间冲突检测：同一会议室已有的预定时段若与目标时段重叠，则判定冲突。
 * 重叠判据：start < existedEnd 且 existedStart < end。
 */
@Component
@RequiredArgsConstructor
public class BookingConflictChecker {

    private final BookRecordMapper bookRecordMapper;

    public boolean hasConflict(Long roomId, LocalDateTime start, LocalDateTime end) {
        Long count = bookRecordMapper.selectCount(
                Wrappers.<BookRecord>lambdaQuery()
                        .eq(BookRecord::getRoomId, roomId)
                        .lt(BookRecord::getStartTime, end)
                        .gt(BookRecord::getEndTime, start));
        return count != null && count > 0;
    }
}
