package com.crm.crm_backend.model;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.persistence.Id;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.persistence.EnumType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;


@Entity// Indique que cette classe est une entité JPA, ce qui signifie qu'elle sera mappée à une table dans la base de données.
@Table(name = "users")// Spécifie que cette classe est une entité JPA et que les instances de cette classe seront stockées dans la table "users" de la base de données.
@Data // Génère automatiquement les getters, setters, equals, hashCode et toString pour la classe User.
@NoArgsConstructor
@AllArgsConstructor
@Builder // Permet de construire des instances de User avec une syntaxe fluide et lisible lors de la création d'objets User.
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(nullable = false, length = 30)
    private String name;

    @Email
    @NotBlank
    @Column(nullable = false, unique = true, length = 30)
    private String email;

    @NotBlank
    @Column(nullable = false, length = 255)
    private String password;

    @Column(nullable = false, length = 15)
    private String telephone;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 15)
    private Role role;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }

    public enum Role {
        admin, manager, commercial
    }
}
