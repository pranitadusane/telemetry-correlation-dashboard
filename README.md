# Telemetry Correlation Dashboard

Full-stack engineering telemetry dashboard that aligns physical crash/structural test sensor measurements against virtual CAE simulation curves to quantify correlation accuracy across vehicle programs (`EV-TRAY-2026`, `FRONT-RAIL-A1`).

## Architecture Overview
```mermaid
flowchart LR
    UI["React 18 + TypeScript UI\n(:3000)"] -->|REST API| API["Spring Boot Backend\n(:8080)"]
    API -->|Compute Correlation & Delta| SVC["TelemetryService\n(/api/telemetry)"]
    DATA["Sample Sensor Dataset\n(docs/sample-telemetry.json)"] -.->|Schema Reference| SVC
```

## Quick Start (Docker Compose)
1. Clone the repository and open the project root:
   ```bash
   git clone [https://github.com/pranitadusane/telemetry-correlation-dashboard.git](https://github.com/pranitadusane/telemetry-correlation-dashboard.git)
   cd telemetry-correlation-dashboard
   ```
2. Start both the Java Spring Boot backend and React frontend:
   ```bash
   docker-compose up --build
   ```
3. Open `http://localhost:3000` in your browser and select a test program (`EV-TRAY-2026` or `FRONT-RAIL-A1`).

## API Endpoints & Sample Data
- `GET /api/health` — Returns backend service status.
- `GET /api/telemetry?programId=EV-TRAY-2026` — Returns time-aligned physical vs. simulated force points and correlation metrics (see `docs/sample-telemetry.json` for payload schema).

## Configuration & Environment Variables
| Variable | Purpose | Default |
| :--- | :--- | :--- |
| `SERVER_PORT` | Spring Boot API port | `8080` |
| `VITE_API_BASE_URL` | Backend URL consumed by the React UI | `http://localhost:8080` |
