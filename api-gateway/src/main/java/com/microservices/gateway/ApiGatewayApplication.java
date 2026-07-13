package com.microservices.gateway;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

/**
 * API GATEWAY - Single Entry Point
 * ──────────────────────────────────
 * All client requests hit port 8080 here.
 * Routes are configured in application.yml.
 * JWT validation happens in AuthFilter before routing.
 *
 * Routes:
 *   /api/auth/**   → auth-service
 *   /api/users/**  → user-service
 *   /api/tickets/** → ticket-service
 *   /api/notify/** → notification-service
 */
@SpringBootApplication
@EnableDiscoveryClient
public class ApiGatewayApplication {
    public static void main(String[] args) {
        SpringApplication.run(ApiGatewayApplication.class, args);
    }
}
