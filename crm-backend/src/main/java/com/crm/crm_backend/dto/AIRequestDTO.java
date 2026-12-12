package com.crm.crm_backend.dto;

import lombok.Data;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class AIRequestDTO {
    private Long leadId;
    private String type; // "email", "summary", "priority"
}