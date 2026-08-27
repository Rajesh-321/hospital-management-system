package com.hms.dto;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class AppointmentRequest {
    @NotNull
    private Long doctorId;
    private Long patientId; // optional if caller is the patient
    @NotNull
    @Future
    private LocalDateTime appointmentTime;
    private String reason;
}
