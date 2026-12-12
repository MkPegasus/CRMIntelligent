package com.crm.crm_backend.dto;

import lombok.Data;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class LeadResponseDTO {
    private Long id;
    private String title;
    private BigDecimal amount;
    private String status;
    private Long contactId;
    private String contactName;
    private Long accountId;
    private String accountName;
    private Long assignedUserId;
    private String assignedUserName;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}