
package com.crm.crm_backend.controller;

import com.crm.crm_backend.model.ActivityLog;
import com.crm.crm_backend.repository.LeadRepository;
import com.crm.crm_backend.service.ActivityLogService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final LeadRepository leadRepository;
    private final ActivityLogService activityLogService;

    @GetMapping
    public ResponseEntity<Map<String, Object>> getDashboard() {
        Map<String, Object> data = new HashMap<>();

        data.put("totalLeads", leadRepository.count());
        data.put("leadsGagnes", leadRepository.countByStatus("gagné"));
        data.put("leadsPerdus", leadRepository.countByStatus("perdu"));
        data.put("leadsActifs", leadRepository.countByStatus("nouveau")
                + leadRepository.countByStatus("contacté")
                + leadRepository.countByStatus("intéressé")
                + leadRepository.countByStatus("proposition"));

        List<ActivityLog> recentActivity = activityLogService.getRecentActivity();
        data.put("recentActivity", recentActivity);

        return ResponseEntity.ok(data);
    }
}