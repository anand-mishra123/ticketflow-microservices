# TicketFlow — Microservices Architecture

A production-ready microservices application built with **Spring Boot**, **Angular 17**, **Kafka**, **PostgreSQL**, and **Docker**.

---

## Architecture Overview

```
User → Angular (4200)
         ↓ HTTP
     API Gateway (8080)           ← JWT validation here
         ↓
  ┌──────┼──────────────┐
  ↓      ↓              ↓
Auth   User          Ticket       Notification
(8081) (8082)        (8083)  →   (8084)
  ↓      ↓              ↓    Kafka   ↓
 PostgreSQL         PostgreSQL      Gmail
 (auth_db)          (ticket_db)     SMTP
```

### Services

| Service              | Port | Description                              |
|----------------------|------|------------------------------------------|
| Angular Frontend     | 4200 | UI (served via Nginx in Docker)          |
| API Gateway          | 8080 | Routes requests, validates JWT           |
| Eureka Server        | 8761 | Service discovery dashboard              |
| Auth Service         | 8081 | Login, register, JWT generation          |
| User Service         | 8082 | User CRUD, profile management            |
| Ticket Service       | 8083 | Ticket CRUD, publishes Kafka events      |
| Notification Service | 8084 | Consumes Kafka, sends Gmail emails       |

---

## Quick Start

### Prerequisites
- Docker Desktop installed and running
- For Gmail: a Google account with 2FA + App Password generated

### 1. Configure environment (secrets)

Copy the template and fill in real values:
```bash
cp .env.example .env
```

Then edit `.env` (it is gitignored — never committed):
```
MAIL_USERNAME=your-actual-gmail@gmail.com
MAIL_PASSWORD=xxxxxxxxxxxxxxxx    # Google App Password (16 chars, no spaces)
JWT_SECRET=a-long-random-secret-min-32-chars
DB_USER=admin
DB_PASS=change-me
```

> Generate App Password: Google Account → Security → 2FA → App Passwords

### 2. Start everything

```bash
cd microservices-app
docker-compose up --build
```

First build takes ~5–10 minutes (Maven downloads dependencies).

### 3. Access the app

| URL                          | What                        |
|------------------------------|-----------------------------|
| http://localhost:4200        | Angular Frontend            |
| http://localhost:8761        | Eureka Dashboard            |
| http://localhost:8080/api/.. | API Gateway (direct)        |

---

## Request Flow (Step by Step)

### Login Flow
```
1. User fills login form in Angular
2. Angular POST /api/auth/login → API Gateway :8080
3. Gateway sees /api/auth/** → routes to auth-service (no JWT check)
4. Auth service validates credentials against PostgreSQL (auth_db)
5. Auth service generates JWT token (contains userId, email, role)
6. Token returned to Angular → stored in localStorage
```

### Create Ticket Flow
```
1. User submits ticket form in Angular
2. Angular POST /api/tickets with Authorization: Bearer <token>
3. API Gateway intercepts → AuthFilter validates JWT
4. Gateway extracts userId + email from JWT → injects as X-User-Id, X-User-Email headers
5. Request routed to ticket-service via Eureka discovery (lb://ticket-service)
6. Ticket service saves ticket to PostgreSQL (ticket_db)
7. Ticket service publishes TicketEvent to Kafka topic "ticket-events"
8. Notification service (subscribed to "ticket-events") receives event
9. Notification service sends HTML email via Gmail SMTP to user's email
10. Ticket response returned to Angular
```

---

## Sample API Calls (curl)

### Register
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"anand","email":"anand@example.com","password":"password123"}'
```

### Login
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"anand@example.com","password":"password123"}'
# Response includes: accessToken
```

### Get All Tickets (authenticated)
```bash
curl http://localhost:8080/api/tickets \
  -H "Authorization: Bearer <your_token>"
```

### Create Ticket
```bash
curl -X POST http://localhost:8080/api/tickets \
  -H "Authorization: Bearer <your_token>" \
  -H "Content-Type: application/json" \
  -d '{"title":"Login button broken","description":"Users cant log in on mobile","priority":"HIGH"}'
```

### Update Ticket Status
```bash
curl -X PUT http://localhost:8080/api/tickets/1 \
  -H "Authorization: Bearer <your_token>" \
  -H "Content-Type: application/json" \
  -d '{"title":"Login button broken","description":"Fix deployed","priority":"HIGH","status":"RESOLVED"}'
```

### Get My Profile
```bash
curl http://localhost:8080/api/users/me \
  -H "Authorization: Bearer <your_token>"
```

---

## Project Structure

```
microservices-app/
├── docker-compose.yml              # Orchestrates all services
├── init-db.sql                     # Creates auth_db, user_db, ticket_db
│
├── eureka-server/                  # Service Discovery (port 8761)
│   ├── Dockerfile
│   ├── pom.xml
│   └── src/main/
│       ├── java/.../EurekaServerApplication.java
│       └── resources/application.yml
│
├── api-gateway/                    # API Gateway (port 8080)
│   ├── Dockerfile
│   ├── pom.xml
│   └── src/main/
│       ├── java/.../
│       │   ├── ApiGatewayApplication.java
│       │   └── filter/AuthFilter.java      ← JWT validation
│       └── resources/application.yml       ← Routes config
│
├── auth-service/                   # Auth Service (port 8081)
│   ├── Dockerfile
│   ├── pom.xml
│   └── src/main/java/.../
│       ├── AuthServiceApplication.java
│       ├── controller/AuthController.java
│       ├── service/AuthService.java
│       ├── model/AuthUser.java
│       ├── repository/AuthUserRepository.java
│       ├── security/JwtUtil.java
│       ├── security/SecurityConfig.java
│       └── dto/AuthDTOs.java
│
├── user-service/                   # User Service (port 8082)
│   ├── Dockerfile
│   ├── pom.xml
│   └── src/main/java/.../
│       ├── UserServiceApplication.java
│       ├── controller/UserController.java
│       ├── service/UserService.java
│       ├── model/User.java
│       ├── repository/UserRepository.java
│       └── security/SecurityConfig.java
│
├── ticket-service/                 # Ticket Service (port 8083)
│   ├── Dockerfile
│   ├── pom.xml
│   └── src/main/java/.../
│       ├── TicketServiceApplication.java
│       ├── controller/TicketController.java
│       ├── service/TicketService.java
│       ├── model/Ticket.java
│       ├── repository/TicketRepository.java
│       ├── security/SecurityConfig.java
│       └── kafka/
│           ├── TicketEvent.java             ← Kafka message schema
│           ├── TicketEventProducer.java     ← Publishes to Kafka
│           └── KafkaProducerConfig.java
│
├── notification-service/           # Notification Service (port 8084)
│   ├── Dockerfile
│   ├── pom.xml
│   └── src/main/java/.../
│       ├── NotificationServiceApplication.java
│       ├── consumer/
│       │   ├── TicketEventConsumer.java     ← Kafka listener
│       │   └── KafkaConsumerConfig.java
│       ├── service/EmailService.java        ← Gmail SMTP
│       └── dto/TicketEvent.java
│
└── angular-frontend/               # Angular 17 UI (port 4200/80)
    ├── Dockerfile
    ├── nginx.conf                   ← Proxies /api → gateway
    ├── angular.json
    ├── package.json
    └── src/
        ├── main.ts
        ├── index.html
        ├── styles.css
        └── app/
            ├── app.component.ts
            ├── app.config.ts
            ├── app.routes.ts
            ├── models/models.ts
            ├── services/
            │   ├── auth.service.ts
            │   ├── ticket.service.ts
            │   └── user.service.ts
            ├── interceptors/auth.interceptor.ts
            ├── guards/auth.guard.ts
            └── components/
                ├── navbar/navbar.component.ts
                ├── login/login.component.ts
                ├── dashboard/dashboard.component.ts
                └── tickets/tickets.component.ts
```

---

## Key Design Decisions

### Why each service has its own DB?
Database-per-service pattern ensures loose coupling. Auth service owns credentials, ticket service owns tickets. No shared schema = independent deployability.

### Why JWT at Gateway level?
Centralizes security. Downstream services trust the headers injected by Gateway (X-User-Id, X-User-Email). No need to repeat JWT logic in every service.

### Why Kafka instead of direct REST calls?
Ticket service doesn't need to know about notification service. Kafka decouples them — ticket service just publishes an event and moves on. Notification service can be scaled, restarted, or replaced independently.

### Eureka service discovery
Gateway uses `lb://service-name` URIs. Eureka resolves these to actual IPs/ports dynamically. Add more instances of any service and Gateway auto load-balances.

---

## Troubleshooting

**Services not starting?**
Start order matters: PostgreSQL + Kafka must be healthy before Spring services start.
Docker Compose `depends_on` + `healthcheck` handles this automatically.

**JWT 401 errors?**
Ensure `JWT_SECRET` in your `.env` is set and identical across api-gateway and auth-service
(both read the same value). Use a long random string (>= 32 chars).

**Emails not sending?**
- Verify Gmail App Password (not your login password)
- Check `MAIL_USERNAME` and `MAIL_PASSWORD` in docker-compose.yml
- Check notification-service logs: `docker logs notification-service`

**View logs for any service:**
```bash
docker logs eureka-server
docker logs api-gateway
docker logs auth-service
docker logs ticket-service
docker logs notification-service
```

**Check Eureka registry (all services should appear):**
http://localhost:8761
