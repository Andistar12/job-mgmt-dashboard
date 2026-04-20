# User Story 02: Add PostgreSQL Integration

## Story
**As a** developer
**I want** PostgreSQL database integration with proper migrations
**So that** I can store and query job data reliably

## Acceptance Criteria
- [ ] PostgreSQL container configured in docker-compose.yml
- [ ] Database connection settings in Django settings
- [ ] Migrations created and applied successfully
- [ ] Database tables created with correct schema
- [ ] Docker image compiles with database dependency
- [ ] Seed data script for testing (optional)

## Context
- PostgreSQL 16 for reliable data persistence
- Separate Docker container for database isolation
- Environment variables for configuration
- Default database: `job_mgmt`, user: `django`

## Implementation Steps

### 1. Configure Database in docker-compose.yml
```yaml
services:
  backend:
    build: ./backend
    ports:
      - "8000:8000"
    env_file:
      - .env
    depends_on:
      - db
    networks:
      - app-network

  db:
    image: postgres:16
    ports:
      - "5432:5432"
    environment:
      - POSTGRES_DB=job_mgmt
      - POSTGRES_USER=django
      - POSTGRES_PASSWORD=${DB_PASSWORD}
    volumes:
      - postgres-data:/var/lib/postgresql/data
    networks:
      - app-network

volumes:
  postgres-data:
```

### 2. Create Database Configuration
Create `backend/.env`:
```env
DB_HOST=db
DB_NAME=job_mgmt
DB_USER=django
DB_PASSWORD=django_password
```

### 3. Configure Django Database Settings
Update `backend/django_project/settings.py`:
```python
import os
from dotenv import load_dotenv

load_dotenv()

DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': os.environ['DB_NAME'],
        'USER': os.environ['DB_USER'],
        'PASSWORD': os.environ['DB_PASSWORD'],
        'HOST': os.environ['DB_HOST'],
        'PORT': '5432',
    }
}
```

### 4. Create Migrations
```bash
cd backend
python manage.py makemigrations
python manage.py migrate
```

### 5. Verify Schema
Expected tables:
- `jobs_job`: id, name, created_at, updated_at, current_status
- `jobs_jobstatus`: id, job_id, status_type, timestamp

### 6. Create Dockerfile for Backend
```dockerfile
FROM python:3.12-slim

WORKDIR /app

# Install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy project
COPY . .

# Expose port
EXPOSE 8000

# Run Django
CMD ["python", "manage.py", "runserver", "0.0.0.0:8000"]
```

## Test Verification

### Run tests to verify:
```bash
# Build and start services
docker compose build
docker compose up -d

# Verify database is reachable
docker compose exec db psql -U django -d job_mgmt -c "SELECT version();"

# Verify migrations applied
docker compose exec backend python manage.py showmigrations

# Seed some test data
docker compose exec backend python manage.py shell -c "
from jobs.models import Job, JobStatus
Job.objects.create(name='Test Job')
print('Seed complete')
"
```

---
**Status**: Pending
**Points**: 2
