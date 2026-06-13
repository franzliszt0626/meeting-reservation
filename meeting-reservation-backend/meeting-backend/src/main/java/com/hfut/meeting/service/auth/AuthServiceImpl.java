package com.hfut.meeting.service.auth;

import com.hfut.meeting.domain.enums.Role;
import com.hfut.meeting.dto.LoginDTO;
import com.hfut.meeting.vo.LoginVO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final LoginStrategyFactory strategyFactory;

    @Override
    public LoginVO login(LoginDTO dto) {
        Role role = Role.fromCode(dto.getRole());
        return strategyFactory.resolve(role).login(dto.getUserId(), dto.getPassword());
    }
}
