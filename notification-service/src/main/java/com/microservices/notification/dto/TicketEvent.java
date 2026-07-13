package com.microservices.notification.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Mirror of ticket-service TicketEvent.
 * Deserialized from Kafka "ticket-events" topic messages.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class TicketEvent {
    private Long ticketId;
    private String title;
    private String status;
    private String priority;
    private String createdByEmail;
    private String eventType;
    private String message;
}
