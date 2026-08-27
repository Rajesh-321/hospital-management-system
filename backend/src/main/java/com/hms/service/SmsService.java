package com.hms.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

/**
 * Thin wrapper around an SMS provider (Twilio by default).
 * Add the Twilio SDK dependency and uncomment the client call to go live;
 * kept provider-agnostic here so this can be swapped for any SMS gateway.
 */
@Service
@Slf4j
public class SmsService {

    @Value("${hms.sms.enabled}")
    private boolean smsEnabled;

    @Value("${twilio.account-sid}")
    private String accountSid;

    @Value("${twilio.auth-token}")
    private String authToken;

    @Value("${twilio.from-number}")
    private String fromNumber;

    @Async
    public void sendSms(String toPhoneNumber, String message) {
        if (!smsEnabled) {
            log.info("[SMS disabled] Would send to {}: {}", toPhoneNumber, message);
            return;
        }
        try {
            // Twilio example (add `com.twilio.sdk:twilio` dependency to pom.xml):
            //
            // Twilio.init(accountSid, authToken);
            // Message.creator(
            //     new PhoneNumber(toPhoneNumber),
            //     new PhoneNumber(fromNumber),
            //     message
            // ).create();
            log.info("SMS sent to {}", toPhoneNumber);
        } catch (Exception e) {
            log.error("Failed to send SMS to {}: {}", toPhoneNumber, e.getMessage());
        }
    }

    public void sendAppointmentReminder(String phone, String doctorName, String time) {
        sendSms(phone, String.format("Reminder: appointment with Dr. %s at %s.", doctorName, time));
    }
}
