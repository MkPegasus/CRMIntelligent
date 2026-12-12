package com.crm.crm_backend.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import java.time.LocalDate;

@Data
public class TaskRequestDTO {

    @NotBlank
    private String titre;

    private LocalDate deadline;
    private Long leadId;
    private Long userId;
}