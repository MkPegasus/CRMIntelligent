package com.crm.crm_backend.controller;

import com.crm.crm_backend.dto.AIResponseDTO;
import com.crm.crm_backend.model.User;
import com.crm.crm_backend.service.AIService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AIController {

    private final AIService aiService;

    @PostMapping("/leads/{id}/generate-email")
    public ResponseEntity<AIResponseDTO> generateEmail(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(aiService.generateEmail(id));
    }

    @PostMapping("/leads/{id}/summarize")
    public ResponseEntity<AIResponseDTO> summarize(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(aiService.generateSummary(id));
    }

    @GetMapping("/leads/{id}/priority")
    public ResponseEntity<AIResponseDTO> getPriority(@PathVariable Long id) {
        return ResponseEntity.ok(aiService.suggestPriority(id)); 
    }
}