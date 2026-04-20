# User Story 09: Makefile and Docker Configuration

## Story
**As a** developer
**I want** a Makefile and Docker Compose configuration
**So that** the project can be built and run with a single command

## Acceptance Criteria
- [ ] Makefile with build, up, stop, clean, test targets
- [ ] docker-compose.yml with all services
- [ ] Backend Dockerfile compiles
- [ ] Frontend Dockerfile compiles
- [ ] Database Dockerfile compiles
- [ ] Playwright Dockerfile compiles
- [ ] .env file template created
- [ ] README.md with setup instructions
- [ ] All services reachable after `make up`
- [ ] Tests pass after build

## Context
- Docker Compose for service orchestration
- Makefile for convenient commands
- Environment variables for configuration
- Local development mode with hot reload

## Implementation Steps

### 1. Create docker-compose.yml

```yaml
# docker-compose.yml
version: '3.8'

services:
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "8000:8000"
    env_file:
      - .env
    environment:
      - DB_HOST=db
      - DB_NAME=job_mgmt
      - DB_USER=django
      - DB_PASSWORD=${DB_PASSWORD:-django_password}
    depends_on:
      - db
    networks:
      - app-network
    volumes:
      - ./backend:/app
    command: python manage.py runserver 0.0.0.0:8000

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
      args:
        - VITE_API_URL=/api
    ports:
      - "3000:3000"
    depends_on:
      - backend
    networks:
      - app-network
    volumes:
      - ./frontend:/app
    command: npm run dev -- --host 0.0.0.0

  db:
    image: postgres:16
    ports:
      - "5432:5432"
    environment:
      - POSTGRES_DB=job_mgmt
      - POSTGRES_USER=django
      - POSTGRES_PASSWORD=${DB_PASSWORD:-django_password}
    volumes:
      - postgres-data:/var/lib/postgresql/data
    networks:
      - app-network
    healthcheck:
      test: ['CMD-SHELL', 'pg_isready -U django -d job_mgmt']
      interval: 5s
      timeout: 5s
      retries: 5

  playwright:
    build:
      context: ./testing
      dockerfile: Dockerfile
    depends_on:
      - backend
      - frontend
    networks:
      - app-network

volumes:
  postgres-data:
```

### 2. Create Makefile

```makefile
# Makefile
.PHONY: build up stop clean test help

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
	@echo "  make test      - Run tests"
	@echo "  make logs      - View service logs"
	@echo "  make shell-backend    - Open backend shell"
	@echo "  make shell-db     - Open database shell"
	@echo ""

build:
	@echo "Building Docker images..."
	docker compose build
	@echo "Build complete!"

up:
	@echo "Starting services..."
	docker compose up -d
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

test:
	@echo "Starting services for tests..."
	docker compose up -d --build playwright
	@echo "Running E2E tests..."
	docker compose exec playwright npx playwright test
	@echo "Stopping playwright container..."
	docker compose down playwright
	@echo "Tests complete!"

logs:
	@echo "Viewing logs..."
	docker compose logs -f

shell-backend:
	@echo "Opening backend shell..."
	docker compose exec backend python manage.py shell

shell-db:
	@echo "Opening database shell..."
	docker compose exec db psql -U django -d job_mgmt

shell-playwright:
	@echo "Opening playwright shell..."
	docker compose exec playwright sh

rebuild:
	@echo "Rebuilding Docker images..."
	docker compose build --no-cache
	@echo "Rebuild complete!"

restart:
	@echo "Restarting services..."
	docker compose restart
	@echo "Services restarted!"
```

### 3. Create Backend Dockerfile

```dockerfile
# backend/Dockerfile
FROM python:3.12-slim

WORKDIR /app

# Install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy project
COPY . .

# Create non-root user
RUN useradd -m django
USER django

# Expose port
EXPOSE 8000

# Run Django
CMD ["python", "manage.py", "runserver", "0.0.0.0:8000"]
```

### 4. Create Frontend Dockerfile

```dockerfile
# frontend/Dockerfile
FROM node:20-alpine

ARG VITE_API_URL
ENV VITE_API_URL=${VITE_API_URL}

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

RUN npm run build

EXPOSE 3000

CMD ["npm", "run", "preview", "--", "--host", "0.0.0.0"]
```

### 5. Create Database Dockerfile (optional)

```dockerfile
# database/Dockerfile
FROM postgres:16

USER root

COPY .env.local /docker-entrypoint-initdb.d/
```

### 6. Create Playwright Dockerfile

```dockerfile
# testing/Dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

EXPOSE 8000

CMD ["npm", "run", "test"]
```

### 7. Create .env.example

```env
# .env.example
DB_HOST=db
DB_NAME=job_mgmt
DB_USER=django
DB_PASSWORD=django_password
DJANGO_SECRET_KEY=django_insecure_default_key_change_in_production
ALLOWED_HOSTS=localhost,backend,127.0.0.1
```

### 8. Create README.md

```markdown
# Job Management Dashboard

A full-stack job management application built with Django, React, and PostgreSQL.

## Quick Start

```bash
# Clone the repository
git clone <repository-url>
cd job-mgmt-dashboard

# Create .env file from template
cp .env.example .env
edit .env with your preferred settings

# Build Docker images
make build

# Start all services
make up

# Open browser
# Backend API: http://localhost:8000/api
# Frontend: http://localhost:3000
```

## Available Commands

| Command | Description |
|---------|-------------|
| `make build` | Build Docker images |
| `make up` | Start all services |
| `make stop` | Stop all services |
| `make clean` | Clean up volumes and images |
| `make test` | Run E2E tests |
| `make logs` | View service logs |

## Architecture

```
┌─────────┐     ┌─────────┐     ┌─────────┐
│ Backend │────▶│ Frontend │────▶│ Browser │
│ :8000   │     │ :3000   │     │         │
└─────────┘     └─────────┘     └─────────┘
       │              │
       ▼              ▼
┌───────────────────────────┐
│          Postgres         │
│         :5432             │
└───────────────────────────┘
```

## API Endpoints

- GET /api/jobs/ - List all jobs
- POST /api/jobs/ - Create new job
- PATCH /api/jobs/{id}/ - Update job status
- DELETE /api/jobs/{id}/ - Delete job
- GET /api/jobs/{id}/ - Get job details

## License

MIT
```

### 9. Create requirements.txt for Backend

```txt
# backend/requirements.txt
Django>=5.0,<6.0
djangorestframework>=3.14
psycopg2-binary>=2.9
python-dotenv>=1.0
```

### 10. Create package.json for Frontend

```json
{
  "name": "job-management-frontend",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "bootstrap": "^5.3.3",
    "axios": "^1.7.2"
  },
  "devDependencies": {
    "@types/react": "^18.3.3",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.0",
    "typescript": "^5.4.5",
    "vite": "^5.3.1"
  }
}
```

## Test Verification

### Run tests to verify:
```bash
# Clean slate
make clean

# Build and start
make build
make up

# Verify services are running
docker compose ps

# Test backend
curl http://localhost:8000/api/jobs/

# Test frontend
curl http://localhost:3000

# Run E2E tests
make test

# View logs
make logs
```

---
**Status**: Pending
**Points**: 3
