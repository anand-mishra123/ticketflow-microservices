package com.microservices.ticket.kafka;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * KAFKA EVENT - published to topic: ticket-events
 * Consumed by notification-service to send emails
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TicketEvent {
    private Long ticketId;
    private String title;
    private String status;
    private String priority;
    private String createdByEmail;  // notification target
    private String eventType;       // TICKET_CREATED | TICKET_UPDATED | TICKET_RESOLVED
    private String message;         // human-readable summary
}
