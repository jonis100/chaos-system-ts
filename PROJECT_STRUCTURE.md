# Project Structure

```
chaosSystem-ts/
├── url-shortener/                   # URL Shortener Service
│   ├── src/
│   │   ├── database/
│   │   │   ├── database.module.ts   # TypeORM configuration
│   │   │   └── shortened-url.entity.ts  # URL entity model
│   │   ├── observability/
│   │   │   ├── metrics.service.ts   # Prometheus metrics
│   │   │   └── observability.module.ts
│   │   ├── url/
│   │   │   ├── dto/
│   │   │   │   ├── url-create.dto.ts
│   │   │   │   ├── url-response.dto.ts
│   │   │   │   └── url-stats.dto.ts
│   │   │   ├── url.controller.ts    # REST API endpoints
│   │   │   ├── url.service.ts       # Business logic
│   │   │   └── url.module.ts
│   │   ├── app.module.ts            # Root application module
│   │   ├── main.ts                  # Application entry point
│   │   └── tracing.ts               # OpenTelemetry setup
│   ├── Dockerfile
│   ├── package.json
│   └── tsconfig.json
│
├── load-generator/                  # Load Generator Service
│   ├── src/
│   │   ├── load/
│   │   │   ├── dto/
│   │   │   │   ├── load-config.dto.ts
│   │   │   │   └── load-stats.dto.ts
│   │   │   ├── load.controller.ts   # REST API endpoints
│   │   │   ├── load.service.ts      # Load generation logic
│   │   │   └── load.module.ts
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── Dockerfile
│   ├── package.json
│   └── tsconfig.json
│
├── grafana/                         # Grafana configuration
│   └── provisioning/
│       ├── dashboards/
│       │   ├── dashboard.yml
│       │   └── url-shortener-dashboard.json
│       └── datasources/
│           └── datasources.yml
│
├── docker-compose.yml               # Docker Compose configuration
├── otel-collector-config.yaml       # OpenTelemetry Collector config
├── prometheus.yml                   # Prometheus configuration
├── init-db.sql                      # Database initialization
├── package.json                     # Root package file
├── tsconfig.json                    # Root TypeScript config
├── .env.example                     # Environment variables template
├── .gitignore
├── Makefile                         # Convenience commands
├── README.md                        # Main documentation
└── PROJECT_STRUCTURE.md             # This file
```

## Key Files

### URL Shortener Service

- **[url.controller.ts](url-shortener/src/url/url.controller.ts)**: HTTP endpoints (POST /shorten, GET /:shortCode, etc.)
- **[url.service.ts](url-shortener/src/url/url.service.ts)**: Core business logic for URL shortening
- **[shortened-url.entity.ts](url-shortener/src/database/shortened-url.entity.ts)**: TypeORM entity for database
- **[metrics.service.ts](url-shortener/src/observability/metrics.service.ts)**: Prometheus metrics collection
- **[tracing.ts](url-shortener/src/tracing.ts)**: OpenTelemetry distributed tracing

### Load Generator Service

- **[load.controller.ts](load-generator/src/load/load.controller.ts)**: API for controlling load generation
- **[load.service.ts](load-generator/src/load/load.service.ts)**: Load generation engine with async requests

### Configuration Files

- **[docker-compose.yml](docker-compose.yml)**: Orchestrates all services (PostgreSQL, OTEL, Prometheus, Grafana, URL Shortener, Load Generator)
- **[otel-collector-config.yaml](otel-collector-config.yaml)**: OpenTelemetry Collector pipeline configuration
- **[prometheus.yml](prometheus.yml)**: Prometheus scrape configurations
- **[init-db.sql](init-db.sql)**: Database schema and initial data

## Service Ports

| Service | Port | Description |
|---------|------|-------------|
| URL Shortener | 8000 | Main application API |
| Load Generator | 8001 | Load testing control API |
| Grafana | 3001 | Metrics visualization |
| Prometheus | 9091 | Metrics storage |
| PostgreSQL | 15432 | Database (mapped from 5432) |
| OTEL Collector (gRPC) | 4317 | Telemetry ingestion |
| OTEL Collector (HTTP) | 4318 | Telemetry ingestion |
| OTEL Metrics Export | 8889 | Prometheus scraping |

## Technology Stack Summary

### Core Frameworks
- **NestJS**: Progressive Node.js framework with dependency injection
- **TypeScript**: Type-safe JavaScript with compile-time checking
- **Express**: HTTP server (embedded in NestJS)

### Database & ORM
- **PostgreSQL 15**: Relational database
- **TypeORM**: Object-Relational Mapping with decorators

### Observability
- **OpenTelemetry**: Auto-instrumentation for Node.js
- **Prometheus**: Metrics collection via prom-client
- **Grafana**: Pre-configured dashboards

### HTTP & Networking
- **Axios**: Promise-based HTTP client for load generator
- **class-validator**: Request validation decorators
- **class-transformer**: Object transformation

## Development Workflow

1. **Install Dependencies**: `make install` or `npm install`
2. **Build TypeScript**: `make build`
3. **Start Services**: `make up` (Docker) or `make dev` (local)
4. **View Logs**: `make logs`
5. **Test API**: `make test-create`, `make test-redirect`
6. **Generate Load**: `make load-start`
7. **View Metrics**: Open Grafana at http://localhost:3001
8. **Stop Services**: `make down`

## Key Design Patterns

- **Dependency Injection**: NestJS modules and providers
- **Repository Pattern**: TypeORM repositories for data access
- **DTO Pattern**: Data Transfer Objects with validation
- **Decorator Pattern**: NestJS decorators for routing, validation, DI
- **Module Pattern**: Separation of concerns across modules
- **Observer Pattern**: Metrics and tracing as cross-cutting concerns
