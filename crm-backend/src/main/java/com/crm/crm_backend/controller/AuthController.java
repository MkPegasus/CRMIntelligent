package com.crm.crm_backend.controller;

import com.crm.crm_backend.dto.AuthRequestDTO;
import com.crm.crm_backend.dto.AuthResponseDTO;
import com.crm.crm_backend.dto.UserRequestDTO;
import com.crm.crm_backend.dto.UserResponseDTO;
import com.crm.crm_backend.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<AuthResponseDTO> login(@Valid @RequestBody AuthRequestDTO dto) {
        return ResponseEntity.ok(authService.login(dto));
    }

    @PostMapping("/register")
    public ResponseEntity<UserResponseDTO> register(@Valid @RequestBody UserRequestDTO dto) {
        return ResponseEntity.ok(authService.register(dto));
    }
}