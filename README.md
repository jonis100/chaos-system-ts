# ChaosSystem - TypeScript/NestJS Implementation

A modern, observable URL shortener system built with TypeScript and NestJS, featuring distributed tracing, metrics collection, and load testing capabilities.

## Overview

This is a complete rewrite of the chaosSystem using TypeScript and NestJS framework. The system consists of:

- **URL Shortener Service**: Main service for creating and managing shortened URLs
- **Load Generator Service**: Configurable load testing service
- **PostgreSQL Database**: Data persistence
- **Observability Stack**: OpenTelemetry, Prometheus, and Grafana

## Architecture

```
┌──────────────────┐
│ Load Generator   │
│  (Port 8001)     │ ──┐
└──────────────────┘   │
                       │ HTTP requests
                       ↓
┌──────────────────────────────────┐
│   URL Shortener Service          │
│      (Port 8000)                 │
│   - NestJS REST API              │
│   - TypeORM + PostgreSQL         │
│   - Prometheus Metrics           │
│   - OpenTelemetry Tracing        │
└─────┬──────────────┬─────────────┘
      │              │
      ↓              ↓
┌──────────┐   ┌────────────────┐
│PostgreSQL│   │ OTEL Collector │
│(Port 5432│   │ (Port 4317)    │
└──────────┘   └────────┬───────┘
                        │
              ┌─────────┴────────┐
              ↓                  ↓
       ┌────────────┐    ┌──────────┐
       │ Prometheus │    │ Grafana  │
       │(Port 9091) │    │(Port 3001│
       └────────────┘    └──────────┘
```

## Features

### URL Shortener Service
- ✅ Create shortened URLs with 6-character random codes
- ✅ Redirect to original URLs with access tracking
- ✅ Get statistics for shortened URLs
- ✅ Health check endpoint
- ✅ Prometheus metrics export
- ✅ OpenTelemetry distributed tracing
- ✅ Request duration tracking
- ✅ Database query performance monitoring

### Load Generator Service
- ✅ Configurable requests per second (RPS)
- ✅ Adjustable create/redirect ratio
- ✅ Error injection for chaos testing
- ✅ Real-time statistics
- ✅ Duration-based load tests
- ✅ Background task execution

### Observability
- ✅ **Metrics**: URL creation rate, redirect counts, request latency, DB query duration
- ✅ **Tracing**: Distributed traces for all operations
- ✅ **Dashboards**: Pre-configured Grafana dashboard
- ✅ **Monitoring**: Prometheus scraping and alerting

## Prerequisites

- Node.js 20+ (recommended)
- Docker and Docker Compose
- npm or yarn

## Quick Start

### 1. Clone and Setup

```bash
cd chaosSystem-ts
cp .env.example .env
```

### 2. Build and Run with Docker Compose

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down
```

### 3. Verify Services

- **URL Shortener**: http://localhost:8000
- **Load Generator**: http://localhost:8001
- **Grafana**: http://localhost:3001 (admin/admin)
- **Prometheus**: http://localhost:9091

## API Documentation

### URL Shortener Service (Port 8000)

#### Create Short URL
```bash
curl -X POST http://localhost:8000/shorten \
  -H "Content-Type: application/json" \
  -d '{"url": "https://example.com/very/long/url"}'

# Response:
{
  "short_code": "aBc123",
  "short_url": "http://localhost:8000/aBc123",
  "original_url": "https://example.com/very/long/url"
}
```

#### Redirect to Original URL
```bash
curl -L http://localhost:8000/aBc123
# Redirects to original URL (307 Temporary Redirect)
```

#### Get URL Statistics
```bash
curl http://localhost:8000/stats/aBc123

# Response:
{
  "short_code": "aBc123",
  "original_url": "https://example.com/very/long/url",
  "created_at": "2025-01-06T10:30:00.000Z",
  "access_count": 42
}
```

#### Health Check
```bash
curl http://localhost:8000/health

# Response:
{
  "status": "healthy",
  "database": "connected"
}
```

#### Prometheus Metrics
```bash
curl http://localhost:8000/metrics
```

### Load Generator Service (Port 8001)

#### Start Load Generation
```bash
# Start with default settings (10 RPS)
curl -X POST http://localhost:8001/start

# Start with custom RPS
curl -X POST http://localhost:8001/start \
  -H "Content-Type: application/json" \
  -d '{"rps": 50}'

# Start with duration (in seconds)
curl -X POST http://localhost:8001/start \
  -H "Content-Type: application/json" \
  -d '{"rps": 20, "duration": 60}'
```

#### Stop Load Generation
```bash
curl -X POST http://localhost:8001/stop

# Response includes final statistics
{
  "status": "success",
  "message": "Load generator stopped",
  "stats": {
    "is_running": false,
    "rps": 10,
    "create_ratio": 0.3,
    "error_injection_rate": 0.05,
    "requests_sent": 1234,
    "errors_encountered": 62,
    "created_urls_count": 370
  }
}
```

#### Get Status
```bash
curl http://localhost:8001/status

# Response:
{
  "is_running": true,
  "rps": 10,
  "create_ratio": 0.3,
  "error_injection_rate": 0.05,
  "requests_sent": 567,
  "errors_encountered": 28,
  "created_urls_count": 170
}
```

#### Update Configuration
```bash
curl -X PUT http://localhost:8001/config \
  -H "Content-Type: application/json" \
  -d '{
    "rps": 20,
    "create_ratio": 0.4,
    "error_injection_rate": 0.1
  }'
```

#### Reset Statistics
```bash
curl -X POST http://localhost:8001/reset
```

## Metrics

The URL Shortener service exports the following Prometheus metrics:

| Metric Name | Type | Description |
|-------------|------|-------------|
| `url_shortener_urls_created_total` | Counter | Total number of URLs created |
| `url_shortener_redirects_total{status}` | Counter | Total redirects (by status: success/not_found) |
| `url_shortener_active_urls` | Gauge | Current number of URLs in system |
| `url_shortener_request_duration_seconds{method,endpoint}` | Histogram | HTTP request duration |
| `url_shortener_db_query_duration_seconds{operation}` | Histogram | Database query duration |

## Development

### Local Development (without Docker)

#### URL Shortener Service

```bash
cd url-shortener

# Install dependencies (from root)
cd .. && npm install
cd url-shortener && npm install

# Set environment variables
export DATABASE_URL=postgresql://urlshortener:urlshortener@localhost:5432/urlshortener
export OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4317
export URL_SHORTENER_PORT=8000

# Start development server
npm run start:dev
```

#### Load Generator Service

```bash
cd load-generator

# Install dependencies
npm install

# Set environment variables
export TARGET_URL=http://localhost:8000
export LOAD_GENERATOR_PORT=8001

# Start development server
npm run start:dev
```

### Building TypeScript

```bash
# URL Shortener
cd url-shortener && npm run build

# Load Generator
cd load-generator && npm run build
```

## Configuration

### Environment Variables

#### URL Shortener Service
- `DATABASE_URL`: PostgreSQL connection string
- `OTEL_EXPORTER_OTLP_ENDPOINT`: OpenTelemetry collector endpoint
- `OTEL_SERVICE_NAME`: Service name for tracing
- `URL_SHORTENER_PORT`: HTTP port (default: 8000)
- `BASE_URL`: Base URL for short links

#### Load Generator Service
- `TARGET_URL`: URL shortener service endpoint
- `DEFAULT_RPS`: Default requests per second (default: 10)
- `CREATE_RATIO`: Ratio of create vs redirect requests (default: 0.3)
- `ERROR_INJECTION_RATE`: Rate of intentional errors (default: 0.05)
- `LOAD_GENERATOR_PORT`: HTTP port (default: 8001)

## Database Schema

```sql
CREATE TABLE shortened_urls (
    id SERIAL PRIMARY KEY,
    original_url VARCHAR NOT NULL,
    short_code VARCHAR(8) UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    access_count INTEGER DEFAULT 0
);

CREATE INDEX idx_short_code ON shortened_urls(short_code);
CREATE INDEX idx_created_at ON shortened_urls(created_at DESC);
```

## Technology Stack

### Backend
- **NestJS**: Progressive Node.js framework
- **TypeScript**: Type-safe JavaScript
- **TypeORM**: Object-Relational Mapping
- **Express**: HTTP server (via NestJS)

### Data & Storage
- **PostgreSQL 15**: Relational database
- **Docker Volumes**: Persistent storage

### Observability
- **OpenTelemetry**: Distributed tracing and metrics
- **Prometheus**: Metrics collection and storage
- **Grafana**: Metrics visualization
- **prom-client**: Prometheus client for Node.js

### Testing & Load
- **Axios**: HTTP client for load generator
- **Custom Load Generator**: Configurable traffic generation

## Grafana Dashboard

Access Grafana at http://localhost:3001 (admin/admin)

The pre-configured dashboard shows:
1. Total Incoming Requests (RPS)
2. Current Request Rate
3. Total URLs Created
4. Active URLs Count
5. Total Redirects
6. Error Rate
7. Request Duration Percentiles (p50, p95, p99)
8. Database Query Duration
9. Redirect Status Distribution

## Troubleshooting

### Database Connection Issues
```bash
# Check PostgreSQL is running
docker-compose ps postgres

# View PostgreSQL logs
docker-compose logs postgres

# Connect to database manually
docker exec -it chaossystem-ts-postgres psql -U urlshortener -d urlshortener
```

### Service Not Starting
```bash
# Check service logs
docker-compose logs url-shortener
docker-compose logs load-generator

# Rebuild services
docker-compose up -d --build
```

### Metrics Not Showing
```bash
# Check OpenTelemetry Collector
docker-compose logs otel-collector

# Check Prometheus targets
# Visit http://localhost:9091/targets

# Verify metrics endpoint
curl http://localhost:8000/metrics
```

## Comparison with Python Version

| Feature | Python (FastAPI) | TypeScript (NestJS) |
|---------|------------------|---------------------|
| Framework | FastAPI | NestJS |
| Language | Python 3.11+ | TypeScript/Node.js |
| ORM | SQLAlchemy | TypeORM |
| HTTP Client | httpx | Axios |
| Metrics | prometheus-client | prom-client |
| Tracing | OpenTelemetry Python | OpenTelemetry Node.js |
| Type Safety | ❌ (runtime with Pydantic) | ✅ (compile-time) |
| Async | asyncio | Promises/async-await |

## License

ISC

## Author

ChaosSystem TypeScript Edition
