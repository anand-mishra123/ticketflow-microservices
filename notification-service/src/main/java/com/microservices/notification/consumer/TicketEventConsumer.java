package com.microservices.notification.consumer;

import com.microservices.notification.dto.TicketEvent;
import com.microservices.notification.service.EmailService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

/**
 * KAFKA CONSUMER
 * Listens to "ticket-events" topic.
 * For every event received → sends an email via EmailService.
 *
 * Flow:
 *   ticket-service publishes event
 *   → Kafka broker stores in "ticket-events" topic
 *   → This consumer picks it up
 *   → EmailService sends HTML email via Gmail SMTP
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class TicketEventConsumer {

    private final EmailService emailService;

    @KafkaListener(
        topics = "ticket-events",
        groupId = "notification-group",
        containerFactory = "kafkaListenerContainerFactory"
    )
    public void consume(TicketEvent event) {
        log.info("Received Kafka event: type={}, ticketId={}, email={}",
            event.getEventType(), event.getTicketId(), event.getCreatedByEmail());

        if (event.getCreatedByEmail() == null || event.getCreatedByEmail().isBlank()) {
            log.warn("No email found for ticket {}, skipping notification", event.getTicketId());
            return;
        }

        emailService.sendTicketNotification(event);
    }
}
