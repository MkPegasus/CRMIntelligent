package com.crm.crm_backend.dto;

import lombok.Data;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class TaskResponseDTO {
    private Long id;
    private String titre;
    private LocalDate deadline;
    private String statut;
    private Long leadId;
    private Long userId;
    private String userName;
    private LocalDateTime createdAt;
}