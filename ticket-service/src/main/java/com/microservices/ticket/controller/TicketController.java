package com.microservices.ticket.controller;

import com.microservices.ticket.model.Ticket;
import com.microservices.ticket.service.TicketService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

/**
 * TICKET CONTROLLER
 * X-User-Id and X-User-Email come from API Gateway (extracted from JWT)
 *
 * GET    /tickets           → all tickets
 * GET    /tickets/my        → tickets for current user
 * GET    /tickets/{id}      → single ticket
 * POST   /tickets           → create ticket (publishes Kafka event)
 * PUT    /tickets/{id}      → update ticket (publishes Kafka event)
 * DELETE /tickets/{id}      → delete ticket
 */
@RestController
@RequestMapping("/tickets")
@RequiredArgsConstructor
public class TicketController {

    private final TicketService ticketService;

    @GetMapping
    public ResponseEntity<List<Ticket>> getAll() {
        return ResponseEntity.ok(ticketService.getAllTickets());
    }

    @GetMapping("/my")
    public ResponseEntity<List<Ticket>> getMyTickets(
            @RequestHeader("X-User-Id") Long userId) {
        return ResponseEntity.ok(ticketService.getMyTickets(userId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Ticket> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ticketService.getById(id));
    }

    @PostMapping
    public ResponseEntity<Ticket> create(
            @RequestBody Ticket ticket,
            @RequestHeader("X-User-Id") Long userId,
            @RequestHeader("X-User-Email") String email) {
        return ResponseEntity.ok(ticketService.createTicket(ticket, userId, email));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Ticket> update(
            @PathVariable Long id,
            @RequestBody Ticket ticket,
            @RequestHeader("X-User-Id") Long userId) {
        return ResponseEntity.ok(ticketService.updateTicket(id, ticket, userId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable Long id,
            @RequestHeader("X-User-Id") Long userId) {
        ticketService.deleteTicket(id, userId);
        return ResponseEntity.noContent().build();
    }
}
