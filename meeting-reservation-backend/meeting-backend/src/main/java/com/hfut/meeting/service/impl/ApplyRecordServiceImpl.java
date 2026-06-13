package com.hfut.meeting.service.impl;

import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.hfut.meeting.common.exception.BusinessException;
import com.hfut.meeting.domain.entity.ApplyRecord;
import com.hfut.meeting.domain.entity.BookRecord;
import com.hfut.meeting.domain.entity.MeetingRoom;
import com.hfut.meeting.domain.entity.VerifyRecord;
import com.hfut.meeting.domain.enums.ApplyStatus;
import com.hfut.meeting.domain.enums.RoomStatus;
import com.hfut.meeting.dto.ApplyDTO;
import com.hfut.meeting.dto.ReviewDTO;
import com.hfut.meeting.mapper.ApplyRecordMapper;
import com.hfut.meeting.mapper.BookRecordMapper;
import com.hfut.meeting.mapper.MeetingRoomMapper;
import com.hfut.meeting.mapper.VerifyRecordMapper;
import com.hfut.meeting.security.CurrentUser;
import com.hfut.meeting.security.UserContext;
import com.hfut.meeting.service.ApplyRecordService;
import com.hfut.meeting.service.support.BookingConflictChecker;
import com.hfut.meeting.vo.ApplyRecordVO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ApplyRecordServiceImpl extends ServiceImpl<ApplyRecordMapper, ApplyRecord>
        implements ApplyRecordService {

    private final VerifyRecordMapper verifyRecordMapper;
    private final BookRecordMapper bookRecordMapper;
    private final MeetingRoomMapper meetingRoomMapper;
    private final BookingConflictChecker conflictChecker;

    @Override
    public ApplyRecordVO submit(ApplyDTO dto) {
        if (dto.getEndTime().isBefore(dto.getStartTime()) || dto.getEndTime().isEqual(dto.getStartTime())) {
            throw new BusinessException("结束时间必须晚于开始时间");
        }
        long bookerId;
        try {
            bookerId = Long.parseLong(dto.getBookerId());
        } catch (NumberFormatException e) {
            throw new BusinessException("预定人信息异常");
        }

        ApplyRecord apply = new ApplyRecord();
        apply.setRoomId(dto.getRoomId());
        apply.setRoomName(dto.getRoomName());
        apply.setBookerId(bookerId);
        apply.setBookerName(dto.getBookerName());
        apply.setBookerPhone(dto.getBookerPhone());
        apply.setBookReason(dto.getBookReason());
        apply.setVerifyStatus(ApplyStatus.PENDING.getCode());
        apply.setStartTime(dto.getStartTime());
        apply.setEndTime(dto.getEndTime());
        save(apply);
        return ApplyRecordVO.of(apply, null);
    }

    @Override
    public List<ApplyRecordVO> listByBooker(String bookerId) {
        long bid;
        try {
            bid = Long.parseLong(bookerId);
        } catch (NumberFormatException e) {
            throw new BusinessException("预定人信息异常");
        }
        List<ApplyRecord> rows = list(Wrappers.<ApplyRecord>lambdaQuery()
                .eq(ApplyRecord::getBookerId, bid)
                .orderByDesc(ApplyRecord::getId));
        if (rows.isEmpty()) {
            return Collections.emptyList();
        }
        Map<Long, String> noteMap = loadVerifyNotes(rows);
        return rows.stream()
                .map(r -> ApplyRecordVO.of(r, noteMap.get(r.getId())))
                .collect(Collectors.toList());
    }

    @Override
    public List<ApplyRecordVO> listPending() {
        List<ApplyRecord> rows = list(Wrappers.<ApplyRecord>lambdaQuery()
                .eq(ApplyRecord::getVerifyStatus, ApplyStatus.PENDING.getCode())
                .orderByAsc(ApplyRecord::getId));
        return rows.stream().map(r -> ApplyRecordVO.of(r, null)).collect(Collectors.toList());
    }

    @Override
    public void cancel(Long id) {
        CurrentUser user = UserContext.require();
        ApplyRecord apply = getById(id);
        if (apply == null) {
            throw new BusinessException("申请不存在");
        }
        if (!String.valueOf(apply.getBookerId()).equals(user.userId())) {
            throw new BusinessException("无权操作他人的申请");
        }
        if (!ApplyStatus.PENDING.codeEquals(apply.getVerifyStatus())) {
            throw new BusinessException("仅可撤销待审核的申请");
        }
        removeById(id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void review(Long id, ReviewDTO dto) {
        ApplyRecord apply = getById(id);
        if (apply == null) {
            throw new BusinessException("申请不存在");
        }
        if (!ApplyStatus.PENDING.codeEquals(apply.getVerifyStatus())) {
            throw new BusinessException("该申请已处理，请勿重复审核");
        }
        Integer result = dto.getResult();
        boolean approved = ApplyStatus.APPROVED.codeEquals(result);
        boolean rejected = ApplyStatus.REJECTED.codeEquals(result);
        if (!approved && !rejected) {
            throw new BusinessException("审核结果不合法");
        }

        if (approved && conflictChecker.hasConflict(apply.getRoomId(), apply.getStartTime(), apply.getEndTime())) {
            throw new BusinessException("该会议室在此时间段已被预定，存在冲突，无法通过");
        }

        apply.setVerifyStatus(result);
        updateById(apply);

        VerifyRecord verify = new VerifyRecord();
        verify.setApplyId(apply.getId());
        verify.setApproverName(dto.getApproverName());
        verify.setApproverPhone(dto.getApproverPhone());
        verify.setResult(result);
        verify.setDescription(dto.getDescription());
        verify.setBookerName(apply.getBookerName());
        verify.setRoomName(apply.getRoomName());
        verifyRecordMapper.insert(verify);

        if (approved) {
            BookRecord book = new BookRecord();
            book.setApplyId(apply.getId());
            book.setRoomId(apply.getRoomId());
            book.setRoomName(apply.getRoomName());
            book.setBookerId(apply.getBookerId());
            book.setBookerName(apply.getBookerName());
            book.setBookReason(apply.getBookReason());
            book.setStartTime(apply.getStartTime());
            book.setEndTime(apply.getEndTime());
            bookRecordMapper.insert(book);

            MeetingRoom room = meetingRoomMapper.selectById(apply.getRoomId());
            if (room != null && RoomStatus.AVAILABLE.codeEquals(room.getStatus())) {
                room.setStatus(RoomStatus.BOOKED.getCode());
                meetingRoomMapper.updateById(room);
            }
        }
    }

    private Map<Long, String> loadVerifyNotes(List<ApplyRecord> rows) {
        List<Long> applyIds = rows.stream().map(ApplyRecord::getId).collect(Collectors.toList());
        List<VerifyRecord> verifies = verifyRecordMapper.selectList(
                Wrappers.<VerifyRecord>lambdaQuery().in(VerifyRecord::getApplyId, applyIds));
        return verifies.stream().collect(Collectors.toMap(
                VerifyRecord::getApplyId, VerifyRecord::getDescription, (a, b) -> a));
    }
}
