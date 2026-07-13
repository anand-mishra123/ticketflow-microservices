# TicketFlow - Setup & Development Guide

## Quick Start (Docker)

### Prerequisites
- Docker Desktop installed and running
- Gmail account with 2FA enabled (for email notifications)

### Steps

1. **Configure Environment Variables**
   ```bash
   cp .env.example .env
   # Edit .env with your Gmail credentials
   ```

2. **Generate Gmail App Password**
   - Go to Google Account → Security
   - Enable 2FA if not already enabled
   - Generate "App Password" for Mail
   - Add to `.env`:
     ```
     MAIL_USERNAME=your-email@gmail.com
     MAIL_PASSWORD=xxxx-xxxx-xxxx-xxxx
     ```

3. **Start All Services**
   ```bash
   docker-compose up --build
   ```
   First build takes 5-10 minutes (Maven downloads dependencies).

4. **Access the Application**
   | Component | URL |
   |-----------|-----|
   | Frontend | http://localhost:4200 |
   | Eureka Dashboard | http://localhost:8761 |
   | API Gateway | http://localhost:8080/api |

---

## Development (Local Setup)

### Prerequisites
- JDK 17+ (Java)
- Node.js 20+ (for Angular)
- Maven 3.8+ (Maven)
- PostgreSQL 15+ (local)
- Kafka + Zookeeper (or run via Docker)

### Build All Services Locally

```bash
# From root directory
mvn clean install

# Or build individual service
cd auth-service
mvn clean install
```

### Run Individual Services

Each service runs on a different port:

```bash
# Terminal 1 - Eureka Server (8761)
cd eureka-server
mvn spring-boot:run

# Terminal 2 - Auth Service (8081)
cd auth-service
mvn spring-boot:run

# Terminal 3 - User Service (8082)
cd user-service
mvn spring-boot:run

# Terminal 4 - Ticket Service (8083)
cd ticket-service
mvn spring-boot:run

# Terminal 5 - Notification Service (8084)
cd notification-service
mvn spring-boot:run

# Terminal 6 - API Gateway (8080)
cd api-gateway
mvn spring-boot:run

# Terminal 7 - Angular Frontend (4200)
cd angular-frontend
npm install
npm start
```

---

## Project Structure

```
microservices-app/
├── pom.xml                     # Parent Maven POM (build all services)
├── .env.example                # Environment variables template
├── .gitignore                  # Git ignore rules
├── .dockerignore               # Docker build ignore rules
├── docker-compose.yml          # Docker Compose orchestration
├── init-db.sql                 # Database initialization
├── README.md                   # Architecture overview
│
├── eureka-server/              # Service Discovery (port 8761)
├── api-gateway/                # API Gateway (port 8080)
├── auth-service/               # Auth Service (port 8081)
├── user-service/               # User Service (port 8082)
├── ticket-service/             # Ticket Service (port 8083)
├── notification-service/       # Notification Service (port 8084)
│
└── angular-frontend/           # Angular 17 UI (port 4200)
```

---

## Maven Commands

### Build All Services
```bash
mvn clean install              # Full build with tests
mvn clean install -DskipTests  # Build without tests
mvn clean package              # Build to JAR only
```

### Run Individual Service
```bash
cd auth-service
mvn spring-boot:run
```

### View Dependencies
```bash
mvn dependency:tree
```

---

## Docker Compose Commands

```bash
# Start all services
docker-compose up --build

# Start in background
docker-compose up -d --build

# Stop all services
docker-compose down

# View logs
docker-compose logs -f api-gateway

# Rebuild specific service
docker-compose build --no-cache auth-service
docker-compose up auth-service
```

---

## Troubleshooting

### Services won't start
- Check Docker Desktop is running
- Ensure port 5432 (PostgreSQL) and 9092 (Kafka) are available
- View logs: `docker-compose logs service-name`

### JWT 401 errors
- Verify `JWT_SECRET` is set in your `.env` (used by both api-gateway and auth-service)
- Use a long random string (>= 32 chars)

### Emails not sending
- Verify Gmail App Password (not login password)
- Check MAIL_USERNAME and MAIL_PASSWORD in `.env`
- View logs: `docker-compose logs notification-service`

### Database connection errors
- Ensure PostgreSQL is healthy: `docker-compose logs postgres`
- Check DB credentials in `.env` match docker-compose.yml
- Wait 10-15 seconds for PostgreSQL to initialize

---

## API Examples

### Register User
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john",
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Login
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
# Response: { "accessToken": "eyJhbGc..." }
```

### Create Ticket (authenticated)
```bash
curl -X POST http://localhost:8080/api/tickets \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Login button broken",
    "description": "Users can't log in on mobile",
    "priority": "HIGH"
  }'
```

### Get All Tickets
```bash
curl http://localhost:8080/api/tickets \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## CI/CD Pipeline

GitHub Actions workflow (`.github/workflows/build.yml`):
- Builds all Maven services
- Runs unit tests
- Builds Angular frontend
- Validates Docker images

Trigger: Push to `main` or `develop`, or Pull Request

---

## Environment Variables Reference

See `.env.example` for all available configuration options.

Key variables:
- `JWT_SECRET` - Must be ≥32 characters
- `MAIL_USERNAME` / `MAIL_PASSWORD` - Gmail App Password
- `DB_URL` / `DB_USER` / `DB_PASS` - PostgreSQL credentials
- `KAFKA_BOOTSTRAP` - Kafka broker address
- `EUREKA_URI` - Eureka Server discovery endpoint
