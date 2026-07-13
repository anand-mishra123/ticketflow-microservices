package com.microservices.ticket.repository;

import com.microservices.ticket.model.Ticket;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TicketRepository extends JpaRepository<Ticket, Long> {
    List<Ticket> findByCreatedByUserId(Long userId);
    List<Ticket> findByStatus(Ticket.Status status);
    List<Ticket> findByAssignedToUserId(Long userId);
}
