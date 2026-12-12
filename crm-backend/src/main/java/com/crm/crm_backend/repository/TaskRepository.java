package com.crm.crm_backend.repository;

import com.crm.crm_backend.model.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByLeadId(Long leadId);
    List<Task> findByUserId(Long userId);
    List<Task> findByStatut(String statut);
    List<Task> findAllByOrderByDeadlineAsc();
    List<Task> findByLead_AssignedUser_IdOrderByDeadlineAsc(Long userId);
}