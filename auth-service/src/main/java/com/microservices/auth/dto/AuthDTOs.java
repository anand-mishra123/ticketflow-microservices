package com.microservices.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

// ─────────────────────────────────────────────
// REQUEST DTOs
// ─────────────────────────────────────────────

public class AuthDTOs {

    @Data
    public static class RegisterRequest {
        @NotBlank(message = "Username is required")
        private String username;

        @Email(message = "Valid email required")
        @NotBlank(message = "Email is required")
        private String email;

        @NotBlank(message = "Password is required")
        @Size(min = 6, message = "Password must be at least 6 characters")
        private String password;
    }

    @Data
    public static class LoginRequest {
        @Email(message = "Valid email required")
        @NotBlank(message = "Email is required")
        private String email;

        @NotBlank(message = "Password is required")
        private String password;
    }

    // ─────────────────────────────────────────────
    // RESPONSE DTOs
    // ─────────────────────────────────────────────

    @Data
    public static class AuthResponse {
        private String accessToken;
        private String tokenType = "Bearer";
        private Long expiresIn;  // seconds
        private String username;
        private String email;
        private String role;

        public AuthResponse(String accessToken, Long expiresIn, String username, String email, String role) {
            this.accessToken = accessToken;
            this.expiresIn = expiresIn;
            this.username = username;
            this.email = email;
            this.role = role;
        }
    }

    @Data
    public static class ErrorResponse {
        private String message;
        private int status;

        public ErrorResponse(String message, int status) {
            this.message = message;
            this.status = status;
        }
    }
}
