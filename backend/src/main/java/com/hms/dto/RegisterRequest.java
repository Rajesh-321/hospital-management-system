package com.hms.dto;

import com.hms.entity.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class RegisterRequest {
    @NotBlank
    private String fullName;
    @NotBlank @Email
    private String email;
    private String phone;
    @NotBlank
    private String password;
    private Role role = Role.PATIENT;
}
