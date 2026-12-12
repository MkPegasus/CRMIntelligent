package com.crm.crm_backend.repository;

import com.crm.crm_backend.model.Contact;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ContactRepository extends JpaRepository<Contact, Long> {
    List<Contact> findByAccountId(Long accountId);
    boolean existsByEmail(String email);
}