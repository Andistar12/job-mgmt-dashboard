# User Story 01: Scaffold Backend

## Story
**As a** developer
**I want** a Django backend scaffolded with proper project structure
**So that** I can implement the API endpoints efficiently

## Acceptance Criteria
- [ ] Django project created with `django-admin startproject`
- [ ] PostgreSQL database integration configured
- [ ] Job and JobStatus models defined with proper fields
- [ ] Dockerfile compiles successfully
- [ ] Django migrations apply correctly
- [ ] API URLs are configured

## Context
- Backend will run in Docker container on port 8000
- Uses PostgreSQL 16 for data persistence
- Environment variables managed via .env file
- API endpoints exposed at `/api/` prefix

## Implementation Steps

### 1. Create Django Project Structure
```bash
cd backend
django-admin startproject django_project
mkdir jobs
touch manage.py
```

### 2. Configure Django Settings
- Set up PostgreSQL in `settings.py`
- Configure DEBUG settings for development
- Add 'jobs' app to `INSTALLED_APPS`
- Configure SECRET_KEY and DATABASE_URL from env vars

### 3. Create Models
```python
# jobs/models.py
from django.db import models
from django.utils import timezone

class Job(models.Model):
    STATUS_CHOICES = [
        ('PENDING', 'PENDING'),
        ('RUNNING', 'RUNNING'),
        ('COMPLETED', 'COMPLETED'),
        ('FAILED', 'FAILED'),
    ]

    id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=255)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    current_status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='PENDING',
    )

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.name} ({self.current_status})"


class JobStatus(models.Model):
    job = models.ForeignKey(Job, on_delete=models.CASCADE, related_name='status_history')
    status_type = models.CharField(
        max_length=20,
        choices=Job.STATUS_CHOICES,
    )
    timestamp = models.DateTimeField(auto_now_add=True)
```

### 4. Create Dockerfile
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

### 5. Create requirements.txt
```txt
Django>=5.0,<6.0
gunicorn>=21.0
psycopg2-binary>=2.9
```

### 6. Configure Environment
Create `.env` template:
```env
DB_HOST=db
DB_NAME=job_mgmt
DB_USER=django
DB_PASSWORD=django_password
DJANGO_SECRET_KEY=django_insecure_default_key_change_in_production
ALLOWED_HOSTS=localhost,backend
```

## Test Verification

### Run tests to verify:
```bash
# Build backend image
docker compose build backend

# Check services are reachable
docker compose up -d

# Verify database connects
docker compose exec backend python manage.py dbshell -c "SELECT version();"
```

---
**Status**: Pending
**Points**: 2
