# Quick Start Guide

Get the ChaosSystem TypeScript up and running in 5 minutes!

## Prerequisites

- Docker and Docker Compose installed
- Ports available: 8000, 8001, 3001, 9091, 15432, 4317, 4318, 8889

## Step 1: Start the System

```bash
cd chaosSystem-ts
docker-compose up -d
```

Wait about 30 seconds for all services to initialize.

## Step 2: Verify Services

```bash
# Check all containers are running
docker-compose ps

# You should see 6 services: postgres, otel-collector, prometheus, grafana, url-shortener, load-generator
```

## Step 3: Create Your First Short URL

```bash
curl -X POST http://localhost:8000/shorten \
  -H "Content-Type: application/json" \
  -d '{"url": "https://github.com/nestjs/nest"}'
```

**Response:**
```json
{
  "short_code": "aB3xY9",
  "short_url": "http://localhost:8000/aB3xY9",
  "original_url": "https://github.com/nestjs/nest"
}
```

## Step 4: Test the Redirect

```bash
# Copy the short_code from above response
curl -L http://localhost:8000/aB3xY9
```

## Step 5: Start Load Testing

```bash
# Start generating 10 requests per second
curl -X POST http://localhost:8001/start

# Check load generator status
curl http://localhost:8001/status
```

**Response:**
```json
{
  "is_running": true,
  "rps": 10,
  "create_ratio": 0.3,
  "error_injection_rate": 0.05,
  "requests_sent": 150,
  "errors_encountered": 8,
  "created_urls_count": 45
}
```

## Step 6: View Metrics in Grafana

1. Open browser to http://localhost:3001
2. Login with: **admin** / **admin**
3. Go to Dashboards → URL Shortener Dashboard
4. Watch real-time metrics from your load test!

## Step 7: Stop Load Testing

```bash
curl -X POST http://localhost:8001/stop
```

## Common Commands

```bash
# View logs
docker-compose logs -f url-shortener
docker-compose logs -f load-generator

# Stop all services
docker-compose down

# Stop and remove volumes (fresh start)
docker-compose down -v

# Restart a service
docker-compose restart url-shortener

# Check service health
curl http://localhost:8000/health
curl http://localhost:8001/health
```

## Makefile Commands

If you prefer using Make:

```bash
# Start everything
make up

# Create test URL
make test-create

# Start load generator
make load-start

# Stop load generator
make load-stop

# View logs
make logs

# Stop everything
make down
```

## Understanding the Metrics

### In Grafana Dashboard (http://localhost:3001):

1. **Total Incoming Requests (RPS)**: Shows request rate over time
2. **Current Request Rate**: Latest RPS value
3. **Total URLs Created**: Counter of all created short URLs
4. **Active URLs**: Current number of URLs in database
5. **Total Redirects**: Counter of successful redirects
6. **Error Rate**: 404s and other errors
7. **Request Duration**: Response time percentiles (p50, p95, p99)
8. **Database Query Duration**: DB performance by operation type
9. **Redirect Status Distribution**: Success vs errors

### In Prometheus (http://localhost:9091):

Query examples:
```promql
# Current request rate
rate(url_shortener_urls_created_total[1m])

# 95th percentile request duration
histogram_quantile(0.95, url_shortener_request_duration_seconds_bucket)

# Error rate
rate(url_shortener_redirects_total{status="not_found"}[1m])
```

## Advanced Load Testing

### High RPS Test
```bash
curl -X POST http://localhost:8001/start \
  -H "Content-Type: application/json" \
  -d '{"rps": 100}'
```

### Duration-Based Test (60 seconds)
```bash
curl -X POST http://localhost:8001/start \
  -H "Content-Type: application/json" \
  -d '{"rps": 50, "duration": 60}'
```

### Adjust Create/Redirect Ratio
```bash
# 50% creates, 50% redirects
curl -X PUT http://localhost:8001/config \
  -H "Content-Type: application/json" \
  -d '{"create_ratio": 0.5}'
```

### Increase Error Injection (Chaos Testing)
```bash
# 20% error rate
curl -X PUT http://localhost:8001/config \
  -H "Content-Type: application/json" \
  -d '{"error_injection_rate": 0.2}'
```

## Troubleshooting

### Services won't start
```bash
# Check if ports are available
lsof -i :8000
lsof -i :8001
lsof -i :3001

# Rebuild containers
docker-compose up -d --build
```

### Database connection errors
```bash
# Check PostgreSQL is healthy
docker-compose logs postgres

# Restart database
docker-compose restart postgres

# Wait for health check
docker-compose ps
```

### Metrics not showing in Grafana
```bash
# Check Prometheus targets
# Open: http://localhost:9091/targets
# All targets should be "UP"

# Verify metrics endpoint
curl http://localhost:8000/metrics

# Check OpenTelemetry Collector
docker-compose logs otel-collector
```

## What's Next?

- Read the full [README.md](README.md) for detailed API documentation
- Explore [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) to understand the codebase
- View the source code in `url-shortener/src/` and `load-generator/src/`
- Customize Grafana dashboards for your needs
- Add your own metrics and traces

## Clean Up

When you're done:

```bash
# Stop services
docker-compose down

# Remove all data (including database)
docker-compose down -v
```

Enjoy experimenting with the ChaosSystem! 🚀
