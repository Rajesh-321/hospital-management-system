package com.hms.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${hms.mail.from}")
    private String fromAddress;

    @Async
    public void sendEmail(String to, String subject, String body) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromAddress);
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
        } catch (Exception e) {
            // Don't let a mail failure break the request that triggered it
            log.error("Failed to send email to {}: {}", to, e.getMessage());
        }
    }

    public void sendAppointmentConfirmation(String to, String patientName, String doctorName, String time) {
        String subject = "Appointment Confirmed";
        String body = String.format(
                "Hi %s,%n%nYour appointment with Dr. %s is confirmed for %s.%n%nThank you,%nHospital Management System",
                patientName, doctorName, time);
        sendEmail(to, subject, body);
    }

    public void sendAppointmentCancellation(String to, String patientName, String doctorName, String time) {
        String subject = "Appointment Cancelled";
        String body = String.format(
                "Hi %s,%n%nYour appointment with Dr. %s scheduled for %s has been cancelled.%n%nHospital Management System",
                patientName, doctorName, time);
        sendEmail(to, subject, body);
    }
}
