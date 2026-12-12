package com.crm.crm_backend.service;

import com.crm.crm_backend.dto.LeadRequestDTO;
import com.crm.crm_backend.dto.LeadResponseDTO;
import com.crm.crm_backend.model.*;
import com.crm.crm_backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class LeadService {

    private final LeadRepository leadRepository;
    private final ContactRepository contactRepository;
    private final AccountRepository accountRepository;
    private final UserRepository userRepository;
    private final ActivityLogService activityLogService;

    public LeadResponseDTO createLead(LeadRequestDTO dto, User currentUser) {
        // Règle métier : contact ou account obligatoire
        if (dto.getContactId() == null && dto.getAccountId() == null) {
            throw new RuntimeException("Un lead doit être lié à un contact ou un account");
        }
        Lead lead = Lead.builder()
                .title(dto.getTitle())
                .amount(dto.getAmount())
                .build();
        if (dto.getContactId() != null) {
            Contact contact = contactRepository.findById(dto.getContactId())
                    .orElseThrow(() -> new RuntimeException("Contact introuvable"));
            lead.setContact(contact);
        }
        if (dto.getAccountId() != null) {
            Account account = accountRepository.findById(dto.getAccountId())
                    .orElseThrow(() -> new RuntimeException("Account introuvable"));
            lead.setAccount(account);
        }
        User assignedUser = dto.getAssignedUserId() != null
                ? userRepository.findById(dto.getAssignedUserId())
                    .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"))
                : currentUser;
        lead.setAssignedUser(assignedUser);
        Lead saved = leadRepository.save(lead);
        activityLogService.log(
                "LeadCreated", "Lead", saved.getId(),
                null, saved.getTitle(),
                "Nouveau lead créé", currentUser
        );
        return toDTO(saved);
    }

    public List<LeadResponseDTO> getAllLeads() {
        return leadRepository.findAll()
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public List<LeadResponseDTO> getLeadsByUser(Long userId) {
        return leadRepository.findByAssignedUserId(userId)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public LeadResponseDTO getLeadById(Long id) {
        Lead lead = leadRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Lead introuvable"));
        return toDTO(lead);
    }

    public LeadResponseDTO changerStatut(Long id, String nouveauStatut, User currentUser) {
        Lead lead = leadRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Lead introuvable"));

        // Règle métier : validation de la transition
        validateTransition(lead.getStatus(), nouveauStatut);

        String ancienStatut = lead.getStatus();
        lead.setStatus(nouveauStatut);
        Lead saved = leadRepository.save(lead);

        // Log de l'événement
        activityLogService.log(
                "LeadStatusChanged", "Lead", saved.getId(),
                ancienStatut, nouveauStatut,
                "Statut mis à jour", currentUser
        );

        // Si gagné → convertir en client
        if ("gagné".equals(nouveauStatut)) {
            convertirEnClient(saved, currentUser);
        }

        // Si perdu → log spécifique
        if ("perdu".equals(nouveauStatut)) {
            activityLogService.log(
                    "LeadLost", "Lead", saved.getId(),
                    ancienStatut, "perdu",
                    "Lead marqué perdu", currentUser
            );
        }

        return toDTO(saved);
    }

    private void validateTransition(String ancienStatut, String nouveauStatut) {
        // On ne peut pas revenir en arrière vers "nouveau"
        if ("nouveau".equals(nouveauStatut) && !"nouveau".equals(ancienStatut)) {
            throw new RuntimeException("Transition de statut invalide");
        }
    }

    private void convertirEnClient(Lead lead, User currentUser) {
        if (lead.getContact() != null) {
            activityLogService.log(
                    "LeadWon", "Lead", lead.getId(),
                    null, "gagné",
                    "Lead converti en client", currentUser
            );
        }
    }
    public LeadResponseDTO updateLead(Long id, LeadRequestDTO dto, User currentUser) {
    Lead lead = leadRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Lead introuvable"));

    lead.setTitle(dto.getTitle());
    lead.setAmount(dto.getAmount());

    if (dto.getContactId() != null) {
        Contact contact = contactRepository.findById(dto.getContactId())
                .orElseThrow(() -> new RuntimeException("Contact introuvable"));
        lead.setContact(contact);
    }

    if (dto.getAccountId() != null) {
        Account account = accountRepository.findById(dto.getAccountId())
                .orElseThrow(() -> new RuntimeException("Account introuvable"));
        lead.setAccount(account);
    }

    if (dto.getAssignedUserId() != null) {
        User assignedUser = userRepository.findById(dto.getAssignedUserId())
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));
        lead.setAssignedUser(assignedUser);
    }

    Lead saved = leadRepository.save(lead);

    activityLogService.log(
            "LeadUpdated", "Lead", saved.getId(),
            null, saved.getTitle(),
            "Lead mis à jour", currentUser
    );

    return toDTO(saved);
}
 
    public LeadResponseDTO toDTO(Lead lead) {
        return new LeadResponseDTO(
                lead.getId(),
                lead.getTitle(),
                lead.getAmount(),
                lead.getStatus(),
                lead.getContact() != null ? lead.getContact().getId() : null,
                lead.getContact() != null ? lead.getContact().getName() : null,
                lead.getAccount() != null ? lead.getAccount().getId() : null,
                lead.getAccount() != null ? lead.getAccount().getName() : null,
                lead.getAssignedUser() != null ? lead.getAssignedUser().getId() : null,
                lead.getAssignedUser() != null ? lead.getAssignedUser().getName() : null,
                lead.getCreatedAt(),
                lead.getUpdatedAt()
        );
    }
}