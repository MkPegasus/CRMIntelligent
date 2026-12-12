package com.crm.crm_backend.dto;

import lombok.Data;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class InteractionResponseDTO {
    private Long id;
    private String type;
    private String contenu;
    private Long leadId;
    private Long userId;
    private String userName;
    private LocalDateTime createdAt;
}