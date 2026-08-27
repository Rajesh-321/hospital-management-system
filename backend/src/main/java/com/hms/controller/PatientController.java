package com.hms.controller;

import com.hms.entity.Patient;
import com.hms.exception.ApiException;
import com.hms.repository.PatientRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/patients")
@RequiredArgsConstructor
public class PatientController {

    private final PatientRepository patientRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR','RECEPTIONIST')")
    public List<Patient> all() {
        return patientRepository.findAll();
    }

    @GetMapping("/{id}")
    public Patient get(@PathVariable Long id) {
        return patientRepository.findById(id)
                .orElseThrow(() -> new ApiException("Patient not found", HttpStatus.NOT_FOUND));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Patient> update(@PathVariable Long id, @RequestBody Patient updates) {
        Patient patient = patientRepository.findById(id)
                .orElseThrow(() -> new ApiException("Patient not found", HttpStatus.NOT_FOUND));
        patient.setDateOfBirth(updates.getDateOfBirth());
        patient.setGender(updates.getGender());
        patient.setBloodGroup(updates.getBloodGroup());
        patient.setAddress(updates.getAddress());
        patient.setEmergencyContact(updates.getEmergencyContact());
        patient.setMedicalHistory(updates.getMedicalHistory());
        return ResponseEntity.ok(patientRepository.save(patient));
    }
}
