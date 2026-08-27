package com.hms.controller;

import com.hms.entity.Doctor;
import com.hms.repository.DoctorRepository;
import com.hms.exception.ApiException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/doctors")
@RequiredArgsConstructor
public class DoctorController {

    private final DoctorRepository doctorRepository;

    @GetMapping
    public List<Doctor> all() {
        return doctorRepository.findAll();
    }

    @GetMapping("/{id}")
    public Doctor get(@PathVariable Long id) {
        return doctorRepository.findById(id)
                .orElseThrow(() -> new ApiException("Doctor not found", HttpStatus.NOT_FOUND));
    }

    @GetMapping("/department/{department}")
    public List<Doctor> byDepartment(@PathVariable String department) {
        return doctorRepository.findByDepartmentIgnoreCase(department);
    }

    @PutMapping("/{id}/availability")
    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR')")
    public ResponseEntity<Doctor> setAvailability(@PathVariable Long id, @RequestParam boolean available) {
        Doctor doctor = doctorRepository.findById(id)
                .orElseThrow(() -> new ApiException("Doctor not found", HttpStatus.NOT_FOUND));
        doctor.setAvailable(available);
        return ResponseEntity.ok(doctorRepository.save(doctor));
    }
}
