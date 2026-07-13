package com.microservices.ticket.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

/**
 * TICKET ENTITY
 * When a ticket is CREATED or STATUS_CHANGED,
 * an event is published to Kafka → notification-service consumes it
 */
@Entity
@Table(name = "tickets")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class Ticket {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Priority priority = Priority.MEDIUM;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status = Status.OPEN;

    // Injected by API Gateway from JWT token
    private Long createdByUserId;
    private String createdByEmail;

    private Long assignedToUserId;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    private LocalDateTime updatedAt;
    private LocalDateTime resolvedAt;

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
        if (this.status == Status.RESOLVED && this.resolvedAt == null)
            this.resolvedAt = LocalDateTime.now();
    }

    public enum Priority { LOW, MEDIUM, HIGH, CRITICAL }

    public enum Status { OPEN, IN_PROGRESS, RESOLVED, CLOSED }
}
