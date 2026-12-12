package com.crm.crm_backend.controller;

import com.crm.crm_backend.dto.TaskRequestDTO;
import com.crm.crm_backend.dto.TaskResponseDTO;
import com.crm.crm_backend.model.User;
import com.crm.crm_backend.service.TaskService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
public class TaskController {

    private final TaskService taskService;

    @PostMapping
    public ResponseEntity<TaskResponseDTO> createTask(
            @Valid @RequestBody TaskRequestDTO dto,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.status(201).body(taskService.createTask(dto, currentUser));
    }

    @GetMapping("/lead/{leadId}")
    public ResponseEntity<List<TaskResponseDTO>> getTasksByLead(
            @PathVariable Long leadId) {
        return ResponseEntity.ok(taskService.getTasksByLead(leadId));
    }
    @GetMapping
    public ResponseEntity<List<TaskResponseDTO>> getAll(
        @AuthenticationPrincipal User currentUser) {
       return ResponseEntity.ok(taskService.getAllTasks(currentUser));
    }
    @PatchMapping("/{id}/complete")
    public ResponseEntity<TaskResponseDTO> completerTask(@PathVariable Long id) {
        return ResponseEntity.ok(taskService.completerTask(id));
    }
}