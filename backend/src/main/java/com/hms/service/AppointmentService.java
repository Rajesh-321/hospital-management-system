package com.hms.service;

import com.hms.dto.AppointmentRequest;
import com.hms.entity.*;
import com.hms.exception.ApiException;
import com.hms.repository.AppointmentRepository;
import com.hms.repository.DoctorRepository;
import com.hms.repository.PatientRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final EmailService emailService;
    private final SmsService smsService;

    private static final DateTimeFormatter FORMAT = DateTimeFormatter.ofPattern("EEE, MMM d yyyy 'at' h:mm a");

    public Appointment book(AppointmentRequest request, Long callerPatientId) {
        Doctor doctor = doctorRepository.findById(request.getDoctorId())
                .orElseThrow(() -> new ApiException("Doctor not found", HttpStatus.NOT_FOUND));

        Long patientId = request.getPatientId() != null ? request.getPatientId() : callerPatientId;
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new ApiException("Patient not found", HttpStatus.NOT_FOUND));

        Appointment appointment = new Appointment();
        appointment.setDoctor(doctor);
        appointment.setPatient(patient);
        appointment.setAppointmentTime(request.getAppointmentTime());
        appointment.setReason(request.getReason());
        appointment.setStatus(AppointmentStatus.SCHEDULED);
        appointmentRepository.save(appointment);

        String time = request.getAppointmentTime().format(FORMAT);
        emailService.sendAppointmentConfirmation(
                patient.getUser().getEmail(), patient.getUser().getFullName(),
                doctor.getUser().getFullName(), time);
        if (patient.getUser().getPhone() != null) {
            smsService.sendAppointmentReminder(patient.getUser().getPhone(), doctor.getUser().getFullName(), time);
        }

        return appointment;
    }

    public Appointment cancel(Long appointmentId) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ApiException("Appointment not found", HttpStatus.NOT_FOUND));
        appointment.setStatus(AppointmentStatus.CANCELLED);
        appointmentRepository.save(appointment);

        emailService.sendAppointmentCancellation(
                appointment.getPatient().getUser().getEmail(),
                appointment.getPatient().getUser().getFullName(),
                appointment.getDoctor().getUser().getFullName(),
                appointment.getAppointmentTime().format(FORMAT));

        return appointment;
    }

    public Appointment updateStatus(Long appointmentId, AppointmentStatus status) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ApiException("Appointment not found", HttpStatus.NOT_FOUND));
        appointment.setStatus(status);
        return appointmentRepository.save(appointment);
    }

    public List<Appointment> forPatient(Long patientId) {
        return appointmentRepository.findByPatientId(patientId);
    }

    public List<Appointment> forDoctor(Long doctorId) {
        return appointmentRepository.findByDoctorId(doctorId);
    }

    public List<Appointment> all() {
        return appointmentRepository.findAll();
    }
}
