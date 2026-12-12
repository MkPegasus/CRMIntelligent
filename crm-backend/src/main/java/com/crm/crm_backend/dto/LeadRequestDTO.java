package com.crm.crm_backend.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class LeadRequestDTO {

    @NotBlank
    private String title;

    private BigDecimal amount;
    private Long contactId;
    private Long accountId;
    private Long assignedUserId;
}