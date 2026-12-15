package com.crm.crm_backend.service;

import com.crm.crm_backend.dto.AuthRequestDTO;
import com.crm.crm_backend.dto.AuthResponseDTO;
import com.crm.crm_backend.dto.UserRequestDTO;
import com.crm.crm_backend.dto.UserResponseDTO;
import com.crm.crm_backend.model.User;
import com.crm.crm_backend.repository.UserRepository;
import com.crm.crm_backend.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthResponseDTO login(AuthRequestDTO dto) {
        // 1. Cherche l'utilisateur par email
        User user = userRepository.findByEmail(dto.getEmail())
                .orElseThrow(() -> new RuntimeException("Email ou mot de passe incorrect"));

        // 2. Vérifie le mot de passe
        if (!passwordEncoder.matches(dto.getPassword(), user.getPassword())) {
            throw new RuntimeException("Email ou mot de passe incorrect");
        }

        // 3. Génère le token JWT
        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());

        // 4. Retourne le token + infos user
        return new AuthResponseDTO(
                token,
                user.getName(),
                user.getEmail(),
                user.getRole().name()
        );
    }

    public UserResponseDTO register(UserRequestDTO dto) {
        if (userRepository.count() > 0) {
            throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.FORBIDDEN, "Registration  is closed");
        }
        if (userRepository.existsByEmail(dto.getEmail())) {
            throw new RuntimeException("Email déjà utilisé");
        }
        User user = User.builder()
                .name(dto.getName())
                .email(dto.getEmail())
                .password(passwordEncoder.encode(dto.getPassword()))
                .telephone(dto.getTelephone())
                .role(User.Role.valueOf(dto.getRole()))
                .build();
        User saved = userRepository.save(user);
        return new UserResponseDTO(
                saved.getId(),
                saved.getName(),
                saved.getEmail(),
                saved.getTelephone(),
                saved.getRole().name()
        );
    }
}