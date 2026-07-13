package com.microservices.ticket.kafka;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

/**
 * KAFKA PRODUCER
 * Publishes ticket lifecycle events to "ticket-events" topic.
 * notification-service subscribes to this topic.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class TicketEventProducer {

    private static final String TOPIC = "ticket-events";
    private final KafkaTemplate<String, TicketEvent> kafkaTemplate;

    public void publishEvent(TicketEvent event) {
        log.info("Publishing Kafka event: type={}, ticketId={}", event.getEventType(), event.getTicketId());
        kafkaTemplate.send(TOPIC, event.getTicketId().toString(), event)
            .whenComplete((result, ex) -> {
                if (ex != null) {
                    log.error("Failed to publish event for ticket {}: {}", event.getTicketId(), ex.getMessage());
                } else {
                    log.info("Event published successfully to partition {}", result.getRecordMetadata().partition());
                }
            });
    }
}
