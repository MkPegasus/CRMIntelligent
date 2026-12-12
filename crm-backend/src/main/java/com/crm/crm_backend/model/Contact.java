package com.crm.crm_backend.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "contacts")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Contact {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(nullable = false, length = 30)
    private String name;

    @Column(length = 30)
    private String surname;

    @Email
    @Column(unique = true, length = 30)
    private String email;

    @Column(unique = true, length = 30)
    private String telephone;

    @Column(length = 30)
    private String location;

    @Column(length = 30)
    private String poste;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "account_id")
    private Account account;

    @OneToMany(mappedBy = "contact", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Lead> leads;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
}