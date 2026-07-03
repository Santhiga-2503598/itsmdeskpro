package com.itsm.deskpro.service;

import com.itsm.deskpro.dto.request.LoginRequest;
import com.itsm.deskpro.dto.request.RegisterRequest;
import com.itsm.deskpro.dto.response.AuthResponse;

public interface AuthService {
    AuthResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
}
