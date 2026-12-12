package com.crm.crm_backend.dto;

import lombok.Data;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ContactResponseDTO {
    private Long id;
    private String name;
    private String surname;
    private String email;
    private String telephone;
    private String location;
    private String poste;
    private Long accountId;
    private String accountName;
    private LocalDateTime createdAt;
}