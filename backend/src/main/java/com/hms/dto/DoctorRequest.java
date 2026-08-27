package com.hms.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class DoctorRequest {
    @NotBlank
    private String fullName;
    private String email;
    private String phone;
    private String password;
    private String specialization;
    private String qualification;
    private int experienceYears;
    private String department;
    private String consultationRoom;
    private double consultationFee;
}
