package com.crm.crm_backend.service;

import com.crm.crm_backend.dto.TaskRequestDTO;
import com.crm.crm_backend.dto.TaskResponseDTO;
import com.crm.crm_backend.model.Lead;
import com.crm.crm_backend.model.Task;
import com.crm.crm_backend.model.User;
import com.crm.crm_backend.repository.LeadRepository;
import com.crm.crm_backend.repository.TaskRepository;
import com.crm.crm_backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TaskService {

    private final TaskRepository taskRepository;
    private final LeadRepository leadRepository;
    private final UserRepository userRepository;

    public TaskResponseDTO createTask(TaskRequestDTO dto, User currentUser) {
        Lead lead = leadRepository.findById(dto.getLeadId())
                .orElseThrow(() -> new RuntimeException("Lead introuvable"));
        Task task = Task.builder()
                .titre(dto.getTitre())
                .deadline(dto.getDeadline())
                .lead(lead)
                .user(currentUser)
                .build();
        if (dto.getUserId() != null) {
            User assignee = userRepository.findById(dto.getUserId())
                    .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));
            task.setUser(assignee);
        }
        return toDTO(taskRepository.save(task));
    }
    public List<TaskResponseDTO> getAllTasks(User currentUser) {
    List<Task> tasks;
    if (currentUser.getRole() == User.Role.admin || currentUser.getRole() == User.Role.manager) {
        tasks = taskRepository.findAllByOrderByDeadlineAsc();
    } else {
        // commercial : uniquement les tasks sur ses leads
        tasks = taskRepository.findByLead_AssignedUser_IdOrderByDeadlineAsc(currentUser.getId());
    }
    return tasks.stream().map(this::toDTO).collect(Collectors.toList());
}
    public List<TaskResponseDTO> getTasksByLead(Long leadId) {
        return taskRepository.findByLeadId(leadId)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public TaskResponseDTO completerTask(Long id) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Tâche introuvable"));
        task.setStatut("fait");
        return toDTO(taskRepository.save(task));
    }

    public TaskResponseDTO toDTO(Task task) {
        return new TaskResponseDTO(
                task.getId(),
                task.getTitre(),
                task.getDeadline(),
                task.getStatut(),
                task.getLead().getId(),
                task.getUser() != null ? task.getUser().getId() : null,
                task.getUser() != null ? task.getUser().getName() : null,
                task.getCreatedAt()
        );
    }
}