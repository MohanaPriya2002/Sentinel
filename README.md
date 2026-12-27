# Sentinel

[![Sentinel CI](https://github.com/MohanaPriya2002/Sentinel/actions/workflows/ci.yml/badge.svg)](https://github.com/MohanaPriya2002/Sentinel/actions/workflows/ci.yml)

### Real-Time Service Reliability & Incident Management Platform

Sentinel is a full-stack service reliability monitoring platform designed to demonstrate automated health monitoring, incident lifecycle management, performance analytics and real-time operational visibility.

The platform provides a controlled environment for simulating service failures, observing their impact and validating automated recovery.

## Key Features

- Real-time service health monitoring
- Asynchronous and concurrent Python health checks
- Automated incident detection and resolution
- Configurable monitoring intervals and request timeouts
- Average and P95 latency analytics
- Historical health check records
- Recorded service availability metrics
- Real-time dashboard updates through WebSockets
- Monitor registration, pause and resume controls
- Interactive fault simulation
- Infrastructure health and worker activity monitoring
- REST API documentation through Swagger
- Automated build validation through GitHub Actions

## Application Screenshots

### Overview Dashboard
![Overview Dashboard](docs/screenshots/Overview.png)

### Monitor Management
![Monitor Management](docs/screenshots/Monitor.png)

### Incident Management
![Incident Management](docs/screenshots/Incident.png)

### Performance Analytics
![Performance Analytics](docs/screenshots/Analytics.png)

### Fault Lab
![Fault Lab](docs/screenshots/FaultLab.png)

### System Health
![System Health](docs/screenshots/SystemHealth.png)

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| UI | Tailwind CSS, Lucide React |
| Data Visualisation | Recharts |
| State Management | TanStack React Query |
| Backend | NestJS, TypeScript |
| Database | PostgreSQL 16 |
| ORM | TypeORM |
| Monitoring Worker | Python, asyncio, HTTPX |
| Real-Time Communication | Socket.IO |
| API Documentation | Swagger / OpenAPI |
| Infrastructure | Docker Compose |
| CI | GitHub Actions |

## System Architecture

```mermaid
flowchart TD
    UI[React Dashboard]
    API[NestJS REST API]
    WS[Socket.IO Gateway]
    DB[(PostgreSQL)]
    WORKER[Python Async Worker]
    ENGINE[Incident Engine]
    ANALYTICS[Analytics Service]

    subgraph LAB[Simulated Fault Lab]
        AUTH[Authentication]
        PAYMENT[Payment]
        NOTIFICATION[Notification]
    end

    UI <-->|REST API| API
    WS -->|Real-time events| UI
    API <-->|TypeORM| DB
    API --> ENGINE
    ENGINE --> DB
    API --> ANALYTICS
    ANALYTICS --> DB
    API --> WS
    ENGINE --> WS
    WORKER <-->|Monitor configuration and results| API
    WORKER -->|HTTP health checks| AUTH
    WORKER -->|HTTP health checks| PAYMENT
    WORKER -->|HTTP health checks| NOTIFICATION
    API --- LAB
```

The application separates the presentation layer, API, monitoring worker and persistence layer.

The Python worker retrieves active monitor configurations, performs asynchronous HTTP health checks and submits the results to the backend.

The backend persists health check records, evaluates incident conditions and publishes real-time events to the dashboard.

The simulated services are hosted within the NestJS Fault Lab rather than independently deployed microservices.

## Application Modules

### Overview

Provides a centralised operational dashboard containing:

- Service health status
- Active incident counts
- Availability metrics
- Response time metrics
- Latency trends
- Recent incidents
- Real-time activity

### Monitor Management

Allows users to:

- Register supported service targets
- Search and filter monitors
- Pause and resume monitoring
- Inspect monitoring configurations
- Review recent health check history
- Investigate HTTP errors and response times

### Incident Management

Automatically detects sustained service failures and tracks incidents through their lifecycle.

Users can review active and resolved incidents, filter records and inspect incident details and durations.

### Performance Analytics

Provides historical latency analysis across supported monitoring windows.

Includes average latency, P95 latency and service-specific performance filtering.

### Fault Lab

Provides controlled fault injection for three simulated service targets:

- Authentication
- Payment
- Notification

Each service supports three simulation modes:

| Mode | Behaviour |
|---|---|
| NORMAL | Successful response with normal simulated latency |
| SLOW | Successful response with approximately 2.5 seconds of artificial delay |
| DOWN | HTTP 503 Service Unavailable |

Fault simulation makes it possible to demonstrate failure detection and recovery without affecting external systems.

### System Health

Provides visibility into:

- Backend API availability
- PostgreSQL connectivity
- Database response latency
- WebSocket connection status
- Backend uptime
- Monitoring worker activity

Worker activity is inferred from the freshness of recorded health checks rather than a dedicated heartbeat endpoint.

## Monitoring Lifecycle

1. The Python worker retrieves registered monitors.
2. Inactive monitors are excluded from execution.
3. Due health checks are executed concurrently.
4. HTTP status codes and response times are evaluated.
5. Results are submitted to the NestJS backend.
6. Health check records are persisted in PostgreSQL.
7. The incident engine evaluates service failures and recovery.
8. Real-time events update the frontend dashboard.

### Health Check Classification

| Status | Condition |
|---|---|
| UP | Successful response within 1,000 ms |
| DEGRADED | Successful response exceeding 1,000 ms |
| DOWN | Non-successful HTTP response, timeout or request error |

Paused and unknown states are additionally represented in the dashboard.

### Incident Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Monitoring
    Monitoring --> FailureDetected: DOWN checks
    FailureDetected --> OpenIncident: 3 consecutive DOWN checks
    FailureDetected --> Monitoring: Failure sequence interrupted
    OpenIncident --> RecoveryDetected: UP check
    RecoveryDetected --> Resolved: 2 consecutive UP checks
    RecoveryDetected --> OpenIncident: Recovery sequence interrupted
    Resolved --> Monitoring
```

The incident engine uses consecutive health check results to reduce unnecessary incident creation from isolated failures.

Transactional database operations and locking are used to maintain consistency during incident processing.

## Project Structure

```text
Sentinel/
├── .github/
│   └── workflows/
│       └── ci.yml
├── backend/
│   ├── src/
│   │   ├── analytics/
│   │   ├── database/
│   │   ├── fault-lab/
│   │   ├── health/
│   │   ├── incidents/
│   │   ├── monitors/
│   │   └── realtime/
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── types/
│   │   └── utils/
│   ├── .env.example
│   └── package.json
├── worker/
│   ├── monitor.py
│   └── requirements.txt
├── docs/
│   └── screenshots/
├── docker-compose.yml
├── .gitignore
└── README.md
```

## Local Installation

### Prerequisites

- Node.js 20.19+ or a compatible newer release
- npm
- Python 3.12 or a compatible newer release
- Docker Desktop
- Git

The application was developed and manually validated on Windows using Node.js 20.19.0 and Python 3.15.2.

### 1. Clone the Repository

```bash
git clone https://github.com/MohanaPriya2002/Sentinel.git
cd Sentinel
```

### 2. Start PostgreSQL

From the project root:

```bash
docker compose up -d
```

Verify the database container:

```bash
docker compose ps
```

PostgreSQL is exposed locally on port 5432.

### 3. Configure and Start the Backend

Open a separate terminal:

```powershell
cd backend
Copy-Item .env.example .env
npm ci
npm run start:dev
```

The backend is available at:

- REST API: http://localhost:4000/api
- Swagger: http://localhost:4000/docs
- System Health: http://localhost:4000/api/health

Development mode automatically synchronises the database schema through TypeORM.

### 4. Configure and Start the Frontend

Open a separate terminal from the project root:

```powershell
cd frontend
Copy-Item .env.example .env
npm ci
npm run dev
```

Open:

http://localhost:5173

### 5. Register Service Monitors

On a fresh database, use the Monitors page to register the supported service targets:

| Name | Target Key | Interval | Timeout |
|---|---|---|---|
| Authentication | auth | 15 seconds | 3000 ms |
| Payment | payment | 30 seconds | 5000 ms |
| Notification | notification | 30 seconds | 5000 ms |

Alternatively, monitors can be registered through Swagger using POST /api/monitors.

Example request:

```json
{
  "name": "Authentication",
  "targetKey": "auth",
  "intervalSeconds": 15,
  "timeoutMs": 3000
}
```

### 6. Start the Python Worker

Open a separate terminal from the project root:

```powershell
cd worker
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python monitor.py
```

The worker will retrieve active monitors and begin executing scheduled health checks.

Keep the backend, frontend, worker and PostgreSQL container running during the demonstration.

## API Reference

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/health | Backend and database health |
| GET | /api/monitors | List registered monitors |
| POST | /api/monitors | Register a monitor |
| GET | /api/monitors/:id | Retrieve monitor details |
| PATCH | /api/monitors/:id/toggle | Pause or resume monitoring |
| GET | /api/monitors/:id/checks | Retrieve recent health checks |
| POST | /api/monitors/:id/checks | Record a health check |
| GET | /api/fault-lab | Retrieve simulation modes |
| GET | /api/fault-lab/:targetKey/health | Execute a simulated health request |
| PATCH | /api/fault-lab/:targetKey/mode | Change simulation mode |

Additional incident and analytics endpoints are documented through Swagger.

## Real-Time Communication

Sentinel uses Socket.IO to communicate operational events between the backend and frontend.

Supported events include:

- health.check.completed
- monitor.status.changed
- incident.created
- incident.resolved
- analytics.updated

The frontend uses these events to refresh relevant application data and maintain operational visibility.

## Demonstration Scenario

To demonstrate Sentinel's automated incident lifecycle:

1. Start all application components.
2. Confirm that the three registered services are operational.
3. Open the Fault Lab.
4. Change Payment to SLOW.
5. Observe the degraded status and increased latency.
6. Change Payment to DOWN.
7. Observe the failed health checks.
8. Wait for an incident to be automatically opened.
9. Restore Payment to NORMAL.
10. Observe automatic incident resolution following successful recovery checks.

Worker failure detection can also be demonstrated by stopping the Python worker, observing stale monitoring activity and restarting the worker.

## Continuous Integration

GitHub Actions is configured to validate changes through three independent jobs:

- Backend dependency installation and compilation
- Frontend ESLint validation and production build
- Python dependency installation and syntax validation

The workflow runs on pushes and pull requests targeting the main branch.

These checks provide build validation rather than comprehensive automated functional test coverage.

## Engineering Decisions

- Modular NestJS architecture separates monitoring, analytics, incidents and infrastructure health.
- Asynchronous Python execution supports concurrent health checks.
- PostgreSQL provides relational persistence for monitors, health checks and incidents.
- Consecutive failure and recovery thresholds reduce incident noise.
- WebSocket events improve operational responsiveness.
- React Query manages server state and data refresh.
- Fault injection enables repeatable reliability demonstrations.
- Environment templates support reproducible local configuration.
- Docker Compose simplifies database provisioning.

## Current Scope and Limitations

Sentinel is a locally runnable engineering portfolio project.

- Monitoring targets are currently limited to three simulated services.
- The simulated services share the backend process.
- Authentication and multi-tenant access control are outside the current scope.
- Worker activity is inferred from recorded health checks.
- Availability metrics are calculated from recorded monitoring results.
- Development database schema synchronisation is enabled.
- Comprehensive automated test coverage is not yet established.
- Production deployment and distributed worker coordination are future enhancements.

## Future Enhancements

- External URL monitoring
- Dedicated worker heartbeat
- Email and webhook alerting
- Authentication and role-based access control
- Database migrations
- Expanded automated testing
- Distributed monitoring workers
- Production deployment

## Author

**Lakshmi Mohana Priya Maddula**

Master of Information Technology (Professional) — Deakin University

- [LinkedIn](https://www.linkedin.com/in/lakshmi-mohana-priya-maddula/)
- [GitHub](https://github.com/MohanaPriya2002)
- [Portfolio](https://lakshmi-portfolio-inky-eight.vercel.app/)

---

Built to explore software reliability, full-stack engineering,
asynchronous monitoring and real-time system observability.
