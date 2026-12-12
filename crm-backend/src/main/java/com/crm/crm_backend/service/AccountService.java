package com.crm.crm_backend.service;

import com.crm.crm_backend.dto.AccountRequestDTO;
import com.crm.crm_backend.dto.AccountResponseDTO;
import com.crm.crm_backend.model.Account;
import com.crm.crm_backend.model.User;
import com.crm.crm_backend.repository.AccountRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AccountService {

    private final AccountRepository accountRepository;
    private final ActivityLogService activityLogService;

    public AccountResponseDTO createAccount(AccountRequestDTO dto, User currentUser) {
        Account account = Account.builder()
                .name(dto.getName())
                .sector(dto.getSector())
                .town(dto.getTown())
                .telephone(dto.getTelephone())
                .email(dto.getEmail())
                .webSite(dto.getWebSite())
                .build();
        Account saved = accountRepository.save(account);
        activityLogService.log(
                "AccountCreated", "Account", saved.getId(),
                null, saved.getName(),
                "Nouveau compte créé", currentUser
        );
        return toDTO(saved);
    }

    public List<AccountResponseDTO> getAllAccounts() {
        return accountRepository.findAll()
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public AccountResponseDTO getAccountById(Long id) {
        Account account = accountRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Account introuvable"));
        return toDTO(account);
    }

    public AccountResponseDTO updateAccount(Long id, AccountRequestDTO dto) {
        Account account = accountRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Account introuvable"));
        account.setName(dto.getName());
        account.setSector(dto.getSector());
        account.setTown(dto.getTown());
        account.setTelephone(dto.getTelephone());
        account.setEmail(dto.getEmail());
        account.setWebSite(dto.getWebSite());
        return toDTO(accountRepository.save(account));
    }

    public void deleteAccount(Long id) {
        accountRepository.deleteById(id);
    }

    public AccountResponseDTO toDTO(Account account) {
        return new AccountResponseDTO(
                account.getId(),
                account.getName(),
                account.getSector(),
                account.getTown(),
                account.getTelephone(),
                account.getEmail(),
                account.getWebSite(),
                account.getCreatedAt()
        );
    }
}