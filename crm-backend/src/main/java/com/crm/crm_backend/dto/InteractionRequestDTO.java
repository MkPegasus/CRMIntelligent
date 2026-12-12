package com.crm.crm_backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class InteractionRequestDTO {

    @NotBlank
    private String type;

    private String contenu;
    @NotNull
    private Long leadId;
}