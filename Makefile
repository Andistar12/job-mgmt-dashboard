all: test

.PHONY: build rebuild up stop clean test help

SHELL := /bin/bash

help:
	@echo "Job Management Dashboard"
	@echo "========================"
	@echo ""
	@echo "Available commands:"
	@echo "  make build     - Build Docker images"
	@echo "  make up        - Start all services"
	@echo "  make stop      - Stop all services"
	@echo "  make clean     - Clean up volumes and images"
	@echo "  make test      - Run E2E tests"
	@echo "  make logs      - View service logs"
	@echo ""

build:
	@echo "Building Docker images..."
	docker compose build
	@echo "Build complete!"

up: build
	@echo "Starting services..."                                                                                                                                                                         
	docker compose up -d 
	@echo "Running Django migrations..."
	docker compose run --no-deps backend python manage.py migrate --noinput
	@echo "Services started!"
	@echo "Backend API: http://localhost:8000/api"
	@echo "Frontend: http://localhost:3000"

stop:
	@echo "Stopping services..."
	docker compose down
	@echo "Services stopped!"

clean:
	@echo "Cleaning up..."
	docker compose down -v
	docker compose rm -f
	docker image prune -f
	@echo "Clean complete!"

test: up
	@echo "Starting services for tests..."
	docker compose up -d
	@echo "Running backend unit tests..."
	docker compose exec backend python manage.py test
	@echo "Running frontend unit tests..."
	docker compose exec frontend npm run test -- --run
	@echo "Running E2E tests..."
	docker compose exec frontend npx playwright test
	@echo "All backend, frontend, and E2E tests complete!"

rebuild:
	@echo "Rebuilding Docker images..."
	docker compose build --no-cache
	@echo "Rebuild complete!"
