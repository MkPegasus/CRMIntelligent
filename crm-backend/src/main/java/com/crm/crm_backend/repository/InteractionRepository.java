package com.crm.crm_backend.repository;

import com.crm.crm_backend.model.Interaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface InteractionRepository extends JpaRepository<Interaction, Long> {
    List<Interaction> findByLeadIdOrderByCreatedAtDesc(Long leadId);
    long countByLeadId(Long leadId);
    List<Interaction> findAllByOrderByCreatedAtDesc();
    List<Interaction> findByLead_AssignedUser_IdOrderByCreatedAtDesc(Long userId);
}