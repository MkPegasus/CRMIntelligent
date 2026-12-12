package com.crm.crm_backend.dto;

import lombok.Data;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ActivityLogResponseDTO {
    private Long id;
    private String event;
    private String description;
    private String entityType;
    private Long entityId;
    private String oldValue;
    private String newValue;
    private Long userId;
    private String userName;
    private LocalDateTime createdAt;
}