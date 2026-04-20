# Job Management Dashboard

A full-stack job management application built with Django, React, and PostgreSQL. Helps customers manage complex computational jobs through a clean, intuitive interface.

## Features

- **Job Management**: Create, view, update, and delete jobs
- **Status Tracking**: Monitor job status (Pending, Running, Completed, Failed)
- **Real-time Updates**: Status changes reflected instantly
- **Job Details**: View complete job history and metadata
- **Responsive UI**: Bootstrap-styled interface

## Quick Start

### Prerequisites

- Docker
- Docker Compose v2
- Make

### Installation

```bash
# Clone repository
git clone <repository-url>
cd job-mgmt-dashboard

# Create environment file
cp .env.example .env

# Build Docker images
make build

# Start all services
make up
```

## Access

- **Frontend**: http://localhost:3000
- **API**: http://localhost:8000/api

## Available Commands

| Command | Description |
|---------|-----|
| `make build` | Build Docker images |
| `make up` | Start all services |
| `make stop` | Stop all services |
| `make clean` | Clean up volumes and images |
| `make test` | Run E2E tests |
| `make logs` | View service logs |

## Architecture

### Technology Stack

- **Backend**: Django 5.x + PostgreSQL 16
- **Frontend**: React 18 + TypeScript + Vite
- **UI**: Bootstrap 5.3
- **Testing**: Playwright (E2E), pytest (backend), Vitest (frontend)
- **Orchestration**: Docker Compose

### Project Structure

```
job-mgmt-dashboard/
├── backend/              # Django application
│   ├── jobs/             # App code
│   ├── django_project/   # Django project
│   └── manage.py
├── frontend/             # React application
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── utils/
│   ├── public/
│   └── tests/e2e/        # Playwright E2E tests
├── ai-prompts/           # AI prompts and architecture
│   ├── architecture/
│   └── user-stories/
├── docker-compose.yml
├── Makefile
└── README.md
```

## API Documentation

### Endpoints

| Method | Endpoint | Description |
|--------|----------|-----|
| GET | `/api/jobs/` | List all jobs (paginated) |
| POST | `/api/jobs/` | Create new job |
| PATCH | `/api/jobs/{id}/` | Update job status |
| DELETE | `/api/jobs/{id}/` | Delete job |
| GET | `/api/jobs/{id}/` | Get job details |

### Example Requests

#### List Jobs

```bash
curl http://localhost:8000/api/jobs/
```

#### Create Job

```bash
curl -X POST http://localhost:8000/api/jobs/ \
  -H "Content-Type: application/json" \
  -d '{"name":"ML Model Training"}'
```

#### Update Status

```bash
curl -X PATCH http://localhost:8000/api/jobs/1/ \
  -H "Content-Type: application/json" \
  -d '{"status_type":"RUNNING"}'
```

#### Get Job Details

```bash
curl http://localhost:8000/api/jobs/1/
```

## Testing

### Unit Tests

```bash
# Run E2E tests
make test

# View logs
make logs
```

### E2E Tests

The `make test` command runs Playwright E2E tests which verify:
- Creating a new job
- Viewing job in table
- Updating job status
- Viewing job details
- Deleting a job

## Troubleshooting

### Backend Won't Start

```bash
# Check database connection
docker compose exec backend python manage.py check

# Run migrations
docker compose exec backend python manage.py migrate
```

### Frontend Build Fails

```bash
# Rebuild frontend
docker compose build frontend
```

### Database Connection Issues

```bash
# Verify database is running
docker compose ps | grep db

# Reboot database
docker compose restart db
```

## Performance Notes

- **Pagination**: Backend paginates results (default 100, max 1000)
- **Database Indexes**: Indexed on `created_at`, `status_type`, `job_id`
- **Query Optimization**: Uses `select_related` and `prefetch_related`
- **Frontend**: Virtual scrolling for large datasets

### Scaling Considerations

For millions of jobs:
- Add Redis caching layer
- Implement CDN for static assets
- Use database connection pooling
- Consider read replicas

## Stretch Goals (Future Enhancements)

- [ ] WebSocket for real-time status updates
- [ ] Celery for job execution
- [ ] Audit logging
- [ ] CSV/PDF export
- [ ] Infinite scroll pagination
- [ ] Authentication/Authorization
- [ ] Rate limiting
- [ ] API versioning

## License

MIT License

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## Support

For issues and questions, please open a GitHub issue.

## Credits

Built with ❤️ using Django, React, and Docker.
