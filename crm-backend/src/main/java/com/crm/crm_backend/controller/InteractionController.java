package com.crm.crm_backend.controller;

import com.crm.crm_backend.dto.InteractionRequestDTO;
import com.crm.crm_backend.dto.InteractionResponseDTO;
import com.crm.crm_backend.model.User;
import com.crm.crm_backend.service.InteractionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/interactions")
@RequiredArgsConstructor
public class InteractionController {

    private final InteractionService interactionService;

    @PostMapping
    public ResponseEntity<InteractionResponseDTO> createInteraction(
            @Valid @RequestBody InteractionRequestDTO dto,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.status(201)
                .body(interactionService.createInteraction(dto, currentUser));
    }
    @GetMapping

    public ResponseEntity<List<InteractionResponseDTO>> getAll(
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(interactionService.getAllInteractions(currentUser));
    }
    @GetMapping("/lead/{leadId}")
    public ResponseEntity<List<InteractionResponseDTO>> getByLead(
            @PathVariable Long leadId) {
        return ResponseEntity.ok(interactionService.getInteractionsByLead(leadId));
    }
}