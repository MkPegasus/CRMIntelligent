package com.crm.crm_backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class AccountRequestDTO {

    @NotBlank
    private String name;

    private String sector;
    private String town;
    private String telephone;

    @Email
    private String email;

    private String webSite;
}