package com.microservices.ticket.service;

import com.microservices.ticket.kafka.TicketEvent;
import com.microservices.ticket.kafka.TicketEventProducer;
import com.microservices.ticket.model.Ticket;
import com.microservices.ticket.repository.TicketRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TicketService {

    private final TicketRepository repo;
    private final TicketEventProducer kafkaProducer;

    public List<Ticket> getAllTickets() {
        return repo.findAll();
    }

    public Ticket getById(Long id) {
        return repo.findById(id)
            .orElseThrow(() -> new RuntimeException("Ticket not found: " + id));
    }

    public List<Ticket> getMyTickets(Long userId) {
        return repo.findByCreatedByUserId(userId);
    }

    /**
     * Create ticket + publish TICKET_CREATED Kafka event
     */
    public Ticket createTicket(Ticket ticket, Long userId, String email) {
        ticket.setCreatedByUserId(userId);
        ticket.setCreatedByEmail(email);
        ticket.setStatus(Ticket.Status.OPEN);
        Ticket saved = repo.save(ticket);

        // Publish event to Kafka → notification-service will email the user
        kafkaProducer.publishEvent(TicketEvent.builder()
            .ticketId(saved.getId())
            .title(saved.getTitle())
            .status(saved.getStatus().name())
            .priority(saved.getPriority().name())
            .createdByEmail(email)
            .eventType("TICKET_CREATED")
            .message("Your ticket '" + saved.getTitle() + "' has been created successfully.")
            .build());

        return saved;
    }

    /**
     * Update ticket + publish TICKET_UPDATED or TICKET_RESOLVED event.
     * Only the ticket's creator may update it.
     */
    public Ticket updateTicket(Long id, Ticket updated, Long userId) {
        Ticket existing = getById(id);
        assertOwner(existing, userId);
        String oldStatus = existing.getStatus().name();

        existing.setTitle(updated.getTitle());
        existing.setDescription(updated.getDescription());
        existing.setPriority(updated.getPriority());
        existing.setStatus(updated.getStatus());
        existing.setAssignedToUserId(updated.getAssignedToUserId());
        Ticket saved = repo.save(existing);

        // Determine event type based on new status
        String eventType = saved.getStatus() == Ticket.Status.RESOLVED
            ? "TICKET_RESOLVED" : "TICKET_UPDATED";

        kafkaProducer.publishEvent(TicketEvent.builder()
            .ticketId(saved.getId())
            .title(saved.getTitle())
            .status(saved.getStatus().name())
            .priority(saved.getPriority().name())
            .createdByEmail(saved.getCreatedByEmail())
            .eventType(eventType)
            .message("Ticket '" + saved.getTitle() + "' status changed from " + oldStatus + " to " + saved.getStatus().name())
            .build());

        return saved;
    }

    /**
     * Delete a ticket. Only the ticket's creator may delete it.
     */
    public void deleteTicket(Long id, Long userId) {
        Ticket existing = getById(id);
        assertOwner(existing, userId);
        repo.deleteById(id);
    }

    /**
     * Enforce that the requesting user owns the ticket.
     * Downstream services trust X-User-Id injected by the API Gateway from the JWT.
     */
    private void assertOwner(Ticket ticket, Long userId) {
        if (ticket.getCreatedByUserId() == null || !ticket.getCreatedByUserId().equals(userId)) {
            throw new AccessDeniedException("You are not allowed to modify ticket " + ticket.getId());
        }
    }
}
