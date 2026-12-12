package com.crm.crm_backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ContactRequestDTO {

    @NotBlank
    private String name;

    private String surname;

    @Email
    private String email;

    private String telephone;
    private String location;
    private String poste;
    private Long accountId;
}