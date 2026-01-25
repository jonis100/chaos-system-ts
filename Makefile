.PHONY: help build up down logs clean install dev test-create test-redirect load-start load-stop metrics

help:
	@echo "ChaosSystem TypeScript - Available Commands:"
	@echo ""
	@echo "  make install        - Install all dependencies"
	@echo "  make build          - Build TypeScript projects"
	@echo "  make up             - Start all services with Docker Compose"
	@echo "  make down           - Stop all services"
	@echo "  make logs           - View logs from all services"
	@echo "  make clean          - Remove all containers, volumes, and built files"
	@echo "  make dev            - Start services in development mode"
	@echo ""
	@echo "  make test-create    - Test creating a short URL"
	@echo "  make test-redirect  - Test redirecting a URL"
	@echo "  make load-start     - Start load generator"
	@echo "  make load-stop      - Stop load generator"
	@echo "  make metrics        - View Prometheus metrics"
	@echo ""

install:
	@echo "Installing dependencies..."
	npm install
	cd url-shortener && npm install
	cd load-generator && npm install

build:
	@echo "Building TypeScript projects..."
	cd url-shortener && npm run build
	cd load-generator && npm run build

up:
	@echo "Starting all services..."
	docker-compose up -d
	@echo ""
	@echo "Services started successfully!"
	@echo "  - URL Shortener: http://localhost:8000"
	@echo "  - Load Generator: http://localhost:8001"
	@echo "  - Grafana: http://localhost:3001 (admin/admin)"
	@echo "  - Prometheus: http://localhost:9091"

down:
	@echo "Stopping all services..."
	docker-compose down

logs:
	docker-compose logs -f

clean:
	@echo "Cleaning up..."
	docker-compose down -v
	rm -rf url-shortener/dist
	rm -rf load-generator/dist
	rm -rf url-shortener/node_modules
	rm -rf load-generator/node_modules
	rm -rf node_modules

dev:
	@echo "Starting development servers..."
	@echo "Make sure PostgreSQL and OTEL Collector are running!"
	@echo "Starting URL Shortener on port 8000..."
	cd url-shortener && npm run start:dev &
	@echo "Starting Load Generator on port 8001..."
	cd load-generator && npm run start:dev &

test-create:
	@echo "Creating a short URL..."
	curl -X POST http://localhost:8000/shorten \
		-H "Content-Type: application/json" \
		-d '{"url": "https://example.com/test"}' | jq

test-redirect:
	@echo "Testing redirect (enter short code):"
	@read -p "Short code: " code; \
	curl -v http://localhost:8000/$$code

load-start:
	@echo "Starting load generator with 10 RPS..."
	curl -X POST http://localhost:8001/start | jq

load-stop:
	@echo "Stopping load generator..."
	curl -X POST http://localhost:8001/stop | jq

metrics:
	@echo "Fetching Prometheus metrics..."
	curl http://localhost:8000/metrics
