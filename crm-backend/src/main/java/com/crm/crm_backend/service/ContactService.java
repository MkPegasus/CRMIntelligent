package com.crm.crm_backend.service;

import com.crm.crm_backend.dto.ContactRequestDTO;
import com.crm.crm_backend.dto.ContactResponseDTO;
import com.crm.crm_backend.model.Account;
import com.crm.crm_backend.model.Contact;
import com.crm.crm_backend.model.User;
import com.crm.crm_backend.repository.AccountRepository;
import com.crm.crm_backend.repository.ContactRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ContactService {

    private final ContactRepository contactRepository;
    private final AccountRepository accountRepository;
    private final ActivityLogService activityLogService;

    public ContactResponseDTO createContact(ContactRequestDTO dto, User currentUser) {
        Contact contact = Contact.builder()
                .name(dto.getName())
                .surname(dto.getSurname())
                .email(dto.getEmail())
                .telephone(dto.getTelephone())
                .location(dto.getLocation())
                .poste(dto.getPoste())
                .build();
        if (dto.getAccountId() != null) {
            Account account = accountRepository.findById(dto.getAccountId())
                    .orElseThrow(() -> new RuntimeException("Account introuvable"));
            contact.setAccount(account);
        }
        Contact saved = contactRepository.save(contact);
        activityLogService.log(
                "ContactCreated", "Contact", saved.getId(),
                null, saved.getName(),
                "Nouveau contact créé", currentUser
        );
        return toDTO(saved);
    }

    public List<ContactResponseDTO> getAllContacts() {
        return contactRepository.findAll()
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public ContactResponseDTO getContactById(Long id) {
        Contact contact = contactRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Contact introuvable"));
        return toDTO(contact);
    }

    public ContactResponseDTO updateContact(Long id, ContactRequestDTO dto) {
        Contact contact = contactRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Contact introuvable"));
        contact.setName(dto.getName());
        contact.setSurname(dto.getSurname());
        contact.setEmail(dto.getEmail());
        contact.setTelephone(dto.getTelephone());
        contact.setLocation(dto.getLocation());
        contact.setPoste(dto.getPoste());
        if (dto.getAccountId() != null) {
            Account account = accountRepository.findById(dto.getAccountId())
                    .orElseThrow(() -> new RuntimeException("Account introuvable"));
            contact.setAccount(account);
        }
        return toDTO(contactRepository.save(contact));
    }

    public void deleteContact(Long id) {
        contactRepository.deleteById(id);
    }

    public ContactResponseDTO toDTO(Contact contact) {
        return new ContactResponseDTO(
                contact.getId(),
                contact.getName(),
                contact.getSurname(),
                contact.getEmail(),
                contact.getTelephone(),
                contact.getLocation(),
                contact.getPoste(),
                contact.getAccount() != null ? contact.getAccount().getId() : null,
                contact.getAccount() != null ? contact.getAccount().getName() : null,
                contact.getCreatedAt()
        );
    }
}