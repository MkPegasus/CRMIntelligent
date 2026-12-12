package com.crm.crm_backend.service;

import com.crm.crm_backend.model.ActivityLog;
import com.crm.crm_backend.model.User;
import com.crm.crm_backend.repository.ActivityLogRepository;
import com.crm.crm_backend.dto.ActivityLogResponseDTO;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ActivityLogService {

    private final ActivityLogRepository activityLogRepository;

    public void log(String event, String entityType, Long entityId,
                    String oldValue, String newValue,
                    String description, User user) {
        ActivityLog log = ActivityLog.builder()
                .event(event)
                .entityType(entityType)
                .entityId(entityId)
                .oldValue(oldValue)
                .newValue(newValue)
                .description(description)
                .user(user)
                .build();
        activityLogRepository.save(log);
    }

    public List<ActivityLog> getRecentActivity() {
        return activityLogRepository.findTop10ByOrderByCreatedAtDesc();
    }

    public List<ActivityLog> getActivityByEntity(String entityType, Long entityId) {
        return activityLogRepository.findByEntityTypeAndEntityId(entityType, entityId);
    }
    public ActivityLogResponseDTO toDTO(ActivityLog log) {
    return new ActivityLogResponseDTO(
            log.getId(),
            log.getEvent(),
            log.getDescription(),
            log.getEntityType(),
            log.getEntityId(),
            log.getOldValue(),
            log.getNewValue(),
            log.getUser().getId(),
            log.getUser().getName(),
            log.getCreatedAt()
    );
}

public List<ActivityLogResponseDTO> getRecentActivityDTO() {
    return activityLogRepository.findTop10ByOrderByCreatedAtDesc()
            .stream()
            .map(this::toDTO)
            .collect(Collectors.toList());
}
}