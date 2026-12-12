package com.crm.crm_backend.controller;

import com.crm.crm_backend.dto.LeadRequestDTO;
import com.crm.crm_backend.dto.LeadResponseDTO;
import com.crm.crm_backend.model.User;
import com.crm.crm_backend.service.LeadService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/leads")
@RequiredArgsConstructor
public class LeadController {

    private final LeadService leadService;

    @PostMapping
    public ResponseEntity<LeadResponseDTO> createLead(
            @Valid @RequestBody LeadRequestDTO dto,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.status(201).body(leadService.createLead(dto, currentUser));
    }

    @GetMapping
    public ResponseEntity<List<LeadResponseDTO>> getAllLeads(
            @AuthenticationPrincipal User currentUser) {
        // Commercial voit ses leads, Manager/Admin voient tout
        if (currentUser.getRole() == User.Role.commercial) {
            return ResponseEntity.ok(leadService.getLeadsByUser(currentUser.getId()));
        }
        return ResponseEntity.ok(leadService.getAllLeads());
    }

    @GetMapping("/{id}")
    public ResponseEntity<LeadResponseDTO> getLeadById(@PathVariable Long id) {
        return ResponseEntity.ok(leadService.getLeadById(id));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<LeadResponseDTO> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal User currentUser) {
        String nouveauStatut = body.get("status");
        return ResponseEntity.ok(leadService.changerStatut(id, nouveauStatut, currentUser));
    }

    @PutMapping("/{id}")
    public ResponseEntity<LeadResponseDTO> updateLead(
            @PathVariable Long id,
            @Valid @RequestBody LeadRequestDTO dto,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(leadService.updateLead(id, dto, currentUser));
    }
}