package com.crm.crm_backend.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "accounts")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Account {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(nullable = false, length = 30)
    private String name;

    @Column(length = 30)
    private String sector;

    @Column(length = 30)
    private String town;

    @Column(length = 15)
    private String telephone;

    @Email
    @Column(unique = true, length = 35)
    private String email;

    @Column(name = "web_site", length = 30)
    private String webSite;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @OneToMany(mappedBy = "account", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Contact> contacts;

    @OneToMany(mappedBy = "account", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Lead> leads;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
}