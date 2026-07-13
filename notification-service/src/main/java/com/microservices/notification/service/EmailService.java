package com.microservices.notification.service;

import com.microservices.notification.dto.TicketEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

/**
 * EMAIL SERVICE
 * Sends HTML emails via Gmail SMTP (App Password required).
 *
 * Gmail setup:
 *   1. Enable 2FA on your Google account
 *   2. Generate an App Password at myaccount.google.com/apppasswords
 *   3. Use that as MAIL_PASSWORD in docker-compose.yml
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    public void sendTicketNotification(TicketEvent event) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(event.getCreatedByEmail());
            helper.setSubject(buildSubject(event));
            helper.setText(buildHtmlBody(event), true);  // true = HTML

            mailSender.send(message);
            log.info("Email sent to {} for event {}", event.getCreatedByEmail(), event.getEventType());

        } catch (MessagingException e) {
            log.error("Failed to send email for ticket {}: {}", event.getTicketId(), e.getMessage());
        }
    }

    private String buildSubject(TicketEvent event) {
        return switch (event.getEventType()) {
            case "TICKET_CREATED"  -> "[Ticket #" + event.getTicketId() + "] New Ticket Created";
            case "TICKET_UPDATED"  -> "[Ticket #" + event.getTicketId() + "] Status Updated → " + event.getStatus();
            case "TICKET_RESOLVED" -> "[Ticket #" + event.getTicketId() + "] Ticket Resolved ✓";
            default                -> "[Ticket #" + event.getTicketId() + "] Notification";
        };
    }

    private String buildHtmlBody(TicketEvent event) {
        String statusColor = switch (event.getStatus()) {
            case "OPEN"        -> "#3B82F6";
            case "IN_PROGRESS" -> "#F59E0B";
            case "RESOLVED"    -> "#10B981";
            case "CLOSED"      -> "#6B7280";
            default            -> "#374151";
        };

        return """
            <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;">
              <div style="background:#1e293b;padding:24px;">
                <h2 style="color:white;margin:0;">🎫 Ticket Notification</h2>
              </div>
              <div style="padding:24px;">
                <p style="color:#374151;">%s</p>
                <table style="width:100%%;border-collapse:collapse;margin-top:16px;">
                  <tr><td style="padding:8px;color:#6b7280;width:120px;">Ticket ID</td><td style="padding:8px;font-weight:bold;">#%d</td></tr>
                  <tr style="background:#f9fafb;"><td style="padding:8px;color:#6b7280;">Title</td><td style="padding:8px;">%s</td></tr>
                  <tr><td style="padding:8px;color:#6b7280;">Priority</td><td style="padding:8px;">%s</td></tr>
                  <tr style="background:#f9fafb;">
                    <td style="padding:8px;color:#6b7280;">Status</td>
                    <td style="padding:8px;"><span style="background:%s;color:white;padding:2px 10px;border-radius:9999px;font-size:12px;">%s</span></td>
                  </tr>
                </table>
                <p style="color:#9ca3af;font-size:12px;margin-top:24px;">This is an automated message from the Ticket Management System.</p>
              </div>
            </div>
            """.formatted(
                event.getMessage(),
                event.getTicketId(),
                event.getTitle(),
                event.getPriority(),
                statusColor,
                event.getStatus()
            );
    }
}
