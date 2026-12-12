package com.crm.crm_backend.dto;

import lombok.Data;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class AccountResponseDTO {
    private Long id;
    private String name;
    private String sector;
    private String town;
    private String telephone;
    private String email;
    private String webSite;
    private LocalDateTime createdAt;
}