package com.itsm.deskpro.service;

import com.itsm.deskpro.dto.request.LoginRequest;
import com.itsm.deskpro.dto.request.RegisterRequest;
import com.itsm.deskpro.dto.response.AuthResponse;
import com.itsm.deskpro.entity.User;
import com.itsm.deskpro.enums.Role;
import com.itsm.deskpro.exception.BadRequestException;
import com.itsm.deskpro.repository.UserRepository;
import com.itsm.deskpro.security.JwtUtils;
import com.itsm.deskpro.service.impl.AuthServiceImpl;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private JwtUtils jwtUtils;
    @Mock private AuthenticationManager authenticationManager;

    @InjectMocks private AuthServiceImpl authService;

    @Test
    @DisplayName("Register succeeds for new email")
    void register_newEmail_returnsToken() {
        RegisterRequest req = new RegisterRequest("Alice", "alice@itsm.com", "pass", Role.END_USER, null, null, null);
        when(userRepository.existsByEmail("alice@itsm.com")).thenReturn(false);
        when(passwordEncoder.encode("pass")).thenReturn("encoded");
        User saved = User.builder().userID(1L).name("Alice").email("alice@itsm.com").role(Role.END_USER).password("encoded").build();
        when(userRepository.save(any())).thenReturn(saved);
        when(jwtUtils.generateToken(any())).thenReturn("jwt-token");

        AuthResponse response = authService.register(req);

        assertThat(response.token()).isEqualTo("jwt-token");
        assertThat(response.role()).isEqualTo(Role.END_USER);
        verify(userRepository).save(any(User.class));
    }

    @Test
    @DisplayName("Register throws BadRequestException for duplicate email")
    void register_duplicateEmail_throws() {
        RegisterRequest req = new RegisterRequest("Alice", "alice@itsm.com", "pass", Role.END_USER, null, null, null);
        when(userRepository.existsByEmail("alice@itsm.com")).thenReturn(true);

        assertThatThrownBy(() -> authService.register(req))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("alice@itsm.com");
    }

    @Test
    @DisplayName("Login returns token on valid credentials")
    void login_validCredentials_returnsToken() {
        User user = User.builder().userID(1L).name("Alice").email("alice@itsm.com").role(Role.END_USER).build();
        UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(user, null, user.getAuthorities());
        when(authenticationManager.authenticate(any())).thenReturn(authToken);
        when(jwtUtils.generateToken(user)).thenReturn("jwt-token");

        AuthResponse response = authService.login(new LoginRequest("alice@itsm.com", "pass"));

        assertThat(response.token()).isEqualTo("jwt-token");
        assertThat(response.email()).isEqualTo("alice@itsm.com");
    }
}
