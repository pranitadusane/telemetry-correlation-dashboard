# Telemetry Correlation Dashboard

Full-stack telemetry correlation and visualization application for comparing physical crash-test sensor curves (`EV-TRAY-2026`, `FRONT-RAIL-A1`) against CAE simulation models. Built with **Java 21**, **Spring Boot**, **Spring Data JPA**, **PostgreSQL**, **Redis**, **React**, **TypeScript**, and **Docker**.

## Architecture & Stack

- **Backend:** Java 21, Spring Boot (`spring-boot-starter-web`, `spring-boot-starter-data-jpa`, `spring-boot-starter-data-redis`), JUnit 5 & Mockito unit tests (`TelemetryServiceTest`)
- **Database & Cache:** PostgreSQL 16 (with persistent volume and healthcheck) and Redis 7
- **Frontend:** React, TypeScript SVG force comparison chart, correlation metrics summary, and data table
- **Containerization:** Multi-stage `backend/Dockerfile` built from repository root, `frontend/Dockerfile`, and `docker-compose.yml`

## API Endpoints

- `GET /api/health` - Returns backend service status.
- `GET /api/telemetry?programId=EV-TRAY-2026` - Returns time-aligned physical vs. simulated force points and correlation metrics (queries PostgreSQL first with fallback to `docs/sample-telemetry.json`).

## Configuration & Environment Variables

| Variable | Purpose | Default |
| :--- | :--- | :--- |
| `SERVER_PORT` | Spring Boot API port | `8080` |
| `SPRING_DATASOURCE_URL` | JDBC URL for PostgreSQL | `jdbc:postgresql://localhost:5432/telemetry` |
| `SPRING_DATASOURCE_USERNAME` | PostgreSQL database username | `telemetry_user` |
| `SPRING_DATASOURCE_PASSWORD` | PostgreSQL database password | `telemetry_pass` |
| `SPRING_DATA_REDIS_HOST` | Redis host for caching | `localhost` |
| `VITE_API_BASE_URL` | Backend URL consumed by the React UI | `http://localhost:8080` |

## Running Tests & Containers

1. Run backend unit tests:
   ```bash
   cd backend
   mvn -B test