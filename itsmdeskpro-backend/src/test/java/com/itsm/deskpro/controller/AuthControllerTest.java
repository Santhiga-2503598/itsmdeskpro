package com.itsm.deskpro.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.itsm.deskpro.dto.request.LoginRequest;
import com.itsm.deskpro.dto.request.RegisterRequest;
import com.itsm.deskpro.dto.response.AuthResponse;
import com.itsm.deskpro.enums.Role;
import com.itsm.deskpro.service.AuthService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(AuthController.class)
class AuthControllerTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;

    @MockBean private AuthService authService;

    @Test
    @DisplayName("POST /auth/login - returns 200 with token")
    void login_returnsToken() throws Exception {
        AuthResponse response = new AuthResponse("jwt-abc", 1L, "Alice", "alice@itsm.com", Role.END_USER);
        when(authService.login(any())).thenReturn(response);

        LoginRequest req = new LoginRequest("alice@itsm.com", "pass");
        mockMvc.perform(post("/api/v1/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").value("jwt-abc"))
                .andExpect(jsonPath("$.role").value("END_USER"));
    }

    @Test
    @DisplayName("POST /auth/register - returns 201 with token")
    void register_returns201() throws Exception {
        AuthResponse response = new AuthResponse("jwt-xyz", 2L, "Bob", "bob@itsm.com", Role.L1_SUPPORT);
        when(authService.register(any())).thenReturn(response);

        RegisterRequest req = new RegisterRequest("Bob", "bob@itsm.com", "pass", Role.L1_SUPPORT, null, null, null);
        mockMvc.perform(post("/api/v1/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.role").value("L1_SUPPORT"));
    }

    @Test
    @DisplayName("POST /auth/login - returns 400 for missing email")
    void login_missingEmail_returns400() throws Exception {
        mockMvc.perform(post("/api/v1/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"password\":\"pass\"}"))
                .andExpect(status().isBadRequest());
    }
}
