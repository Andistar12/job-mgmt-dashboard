# Django Backend for Job Management Dashboard

## Project Structure

```
backend/
├── django_project/          # Django project settings
│   ├── settings.py          # Django settings configuration
│   ├── urls.py              # Main URL configuration
│   ├── wsgi.py              # WSGI application entry point
│   └── __init__.py
├── jobs/                    # Main app
│   ├── models.py            # Job and JobStatus models
│   ├── views.py             # API views
│   ├── serializers.py       # DRF serializers
│   ├── urls.py              # App URL patterns
│   ├── apps.py              # App configuration
│   ├── management/          # Management commands
│   │   ├── commands/
│   │   │   └── init_db.py   # Initialize database with sample data
│   ├── migrations/          # Database migrations
│   ├── tests/               # Model tests
│   └── __init__.py
├── manage.py                # Django management script
├── requirements.txt         # Python dependencies
└── Dockerfile               # Container build file
```

## Models

### Job
- `id`: Primary key (Auto-created BigAutoField)
- `name`: Job name (CharField, max_length=255)
- `current_status`: Current status (ChoiceField: PENDING, RUNNING, COMPLETED, FAILED)
- `created_at`: Creation timestamp (DateTimeField, auto_now_add=True)
- `updated_at`: Last update timestamp (DateTimeField, auto_now=True)

### JobStatus
- `id`: Primary key (Auto-created BigAutoField)
- `job`: Foreign key to Job model
- `status_type`: Status type (ChoiceField: PENDING, RUNNING, COMPLETED, FAILED)
- `timestamp`: Status change timestamp (DateTimeField, auto_now_add=True)

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/jobs/` | GET | List all jobs (paginated) |
| `/api/jobs/` | POST | Create a new job |
| `/api/jobs/<id>/` | GET | Get job details |
| `/api/jobs/<id>/` | PUT | Update job (all fields) |
| `/api/jobs/<id>/` | PATCH | Update job (specific fields) |
| `/api/jobs/<id>/` | DELETE | Delete job |
| `/api/jobs/<id>/status/` | POST | Add status entry |
| `/api/jobs/<id>/status/list/` | GET | List job status history |
| `/api/statuses/` | GET | List available status types |

## Pagination

- Default page size: 100
- Maximum page size: 1000

## Environment Variables

- `DB_HOST`: Database host (default: `db`)
- `DB_NAME`: Database name (default: `job_mgmt`)
- `DB_USER`: Database user (default: `django`)
- `DB_PASSWORD`: Database password (default: `django_password`)
- `DB_PORT`: Database port (default: `5432`)
- `DJANGO_SECRET_KEY`: Django secret key
- `ALLOWED_HOSTS`: Comma-separated allowed hosts

## Running Locally

```bash
# Activate virtual environment (optional)
python3 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Create superuser (optional)
python manage.py createsuperuser

# Run development server
python manage.py runserver

# Apply sample data
python manage.py init_db
```

## Docker Usage

```bash
# Build backend image
docker compose build backend

# Start all services
docker compose up -d

# View logs
docker compose logs -f backend

# Stop services
docker compose down

# Remove volumes (for fresh start)
docker compose down --volumes
```

## API Tests

```bash
# List all jobs
curl http://localhost:8000/api/jobs/

# Get specific job
curl http://localhost:8000/api/jobs/1/

# Create job
curl -X POST http://localhost:8000/api/jobs/ \
  -H "Content-Type: application/json" \
  -d '{"name": "New Job", "current_status": "PENDING"}'

# Add status to job
curl -X POST http://localhost:8000/api/jobs/1/status/ \
  -H "Content-Type: application/json" \
  -d '{"status_type": "RUNNING"}'
```

## Development Commands

```bash
# Run tests
python manage.py test

# Create new migration
python manage.py makemigrations jobs

# Apply migrations
python manage.py migrate

# Check migrations status
python manage.py showmigrations
```
