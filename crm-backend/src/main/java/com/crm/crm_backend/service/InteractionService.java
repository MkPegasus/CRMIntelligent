package com.crm.crm_backend.service;

import com.crm.crm_backend.dto.InteractionRequestDTO;
import com.crm.crm_backend.dto.InteractionResponseDTO;
import com.crm.crm_backend.model.Interaction;
import com.crm.crm_backend.model.Lead;
import com.crm.crm_backend.model.User;
import com.crm.crm_backend.repository.InteractionRepository;
import com.crm.crm_backend.repository.LeadRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class InteractionService {

    private final InteractionRepository interactionRepository;
    private final LeadRepository leadRepository;
    private final ActivityLogService activityLogService;

    public InteractionResponseDTO createInteraction(InteractionRequestDTO dto, User currentUser) {
        Lead lead = leadRepository.findById(dto.getLeadId())
                .orElseThrow(() -> new RuntimeException("Lead introuvable"));
        Interaction interaction = Interaction.builder()
                .type(dto.getType())
                .contenu(dto.getContenu())
                .lead(lead)
                .user(currentUser)
                .build();
        Interaction saved = interactionRepository.save(interaction);
        activityLogService.log(
                "InteractionAdded", "Interaction", saved.getId(),
                null, dto.getType(),
                "Interaction ajoutée sur lead #" + lead.getId(), currentUser
        );
        return toDTO(saved);
    }

    public List<InteractionResponseDTO> getInteractionsByLead(Long leadId) {
        return interactionRepository.findByLeadIdOrderByCreatedAtDesc(leadId)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }
public List<InteractionResponseDTO> getAllInteractions(User currentUser) {
    List<Interaction> interactions;
    if (currentUser.getRole() == User.Role.admin || currentUser.getRole() == User.Role.manager) {
        interactions = interactionRepository.findAllByOrderByCreatedAtDesc();
    } else {
        // commercial : uniquement les interactions sur ses leads
        interactions = interactionRepository.findByLead_AssignedUser_IdOrderByCreatedAtDesc(currentUser.getId());
    }
    return interactions.stream().map(this::toDTO).collect(Collectors.toList());
}

    public InteractionResponseDTO toDTO(Interaction interaction) {
        return new InteractionResponseDTO(
                interaction.getId(),
                interaction.getType(),
                interaction.getContenu(),
                interaction.getLead().getId(),
                interaction.getUser().getId(),
                interaction.getUser().getName(),
                interaction.getCreatedAt()
        );
    }
}