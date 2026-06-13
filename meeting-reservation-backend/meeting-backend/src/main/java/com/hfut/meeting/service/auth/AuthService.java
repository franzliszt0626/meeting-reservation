package com.hfut.meeting.service.auth;

import com.hfut.meeting.dto.LoginDTO;
import com.hfut.meeting.vo.LoginVO;

public interface AuthService {
    LoginVO login(LoginDTO dto);
}
