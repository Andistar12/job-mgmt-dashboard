# Job Management Dashboard - Architectural Design Document

## Overview

A full-stack CRUD application for managing computational jobs, built with Django (backend) and React/TypeScript (frontend), containerized with Docker.

---

## Technology Stack

### Backend
- **Framework**: Django 5.x
- **Database**: PostgreSQL 16
- **API Style**: RESTful
- **Docker**: Multi-stage build for production optimization

### Frontend
- **Framework**: React 18.x with TypeScript
- **Build Tool**: Vite
- **UI Library**: Bootstrap 5.3
- **State Management**: React hooks + native state

### Testing
- **Backend**: Django test framework + pytest
- **Frontend**: React Testing Library + Vitest
- **E2E**: Playwright (running in separate Docker container)

### Orchestration
- **Docker Compose** for service orchestration
- **Makefile** for convenient commands

---

## Data Models

### Job Model

```python
class Job(models.Model):
    id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=255)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    current_status = models.CharField(
        max_length=20,
        choices=[
            ('PENDING', 'PENDING'),
            ('RUNNING', 'RUNNING'),
            ('COMPLETED', 'COMPLETED'),
            ('FAILED', 'FAILED'),
        ],
        default='PENDING'
    )
```

### JobStatus Model

```python
class JobStatus(models.Model):
    id = models.AutoField(primary_key=True)
    job = models.ForeignKey(Job, on_delete=models.CASCADE)
    status_type = models.CharField(
        max_length=20,
        choices=[
            ('PENDING', 'PENDING'),
            ('RUNNING', 'RUNNING'),
            ('COMPLETED', 'COMPLETED'),
            ('FAILED', 'FAILED'),
        ]
    )
    timestamp = models.DateTimeField(auto_now_add=True)
```

**Design Rationale**: The `Job` model includes a `current_status` field to avoid N+1 queries when listing jobs. On `PATCH`, we perform a transaction to update both `Job` and `JobStatus`. On `GET /api/jobs`, we fetch only the `Job` table (single query).

---

## API Endpoints

### Jobs API

| Method | Endpoint | Description | Parameters |
|--------|----------|-------------|------------|
| GET | `/api/jobs/` | List all jobs | `?page=1&limit=100&status=RUNNING&sort=-created_at&search=fluid` |
| POST | `/api/jobs/` | Create new job | Body: `name` (required) |
| PATCH | `/api/jobs/{id}/` | Update job status | Body: `status_type` |
| DELETE | `/api/jobs/{id}/` | Delete job | - |
| GET | `/api/jobs/{id}/` | Get job details | - |

**Response Format (List):**
```json
{
  "count": 10,
  "next": "/api/jobs/?page=2...",
  "previous": null,
  "results": [
    {
      "id": 1,
      "name": "ML Model Training",
      "created_at": "2026-04-18T10:00:00Z",
      "updated_at": "2026-04-18T10:05:00Z",
      "current_status": "RUNNING"
    }
  ]
}
```

**Response Format (Single):**
```json
{
  "id": 1,
  "name": "ML Model Training",
  "created_at": "2026-04-18T10:00:00Z",
  "updated_at": "2026-04-18T10:05:00Z",
  "current_status": "RUNNING",
  "status_history": [
    {
      "id": 1,
      "status_type": "PENDING",
      "timestamp": "2026-04-18T10:00:00Z"
    },
    {
      "id": 2,
      "status_type": "RUNNING",
      "timestamp": "2026-04-18T10:05:00Z"
    }
  ]
}
```

---

## Frontend Architecture

### Component Structure

```
frontend/src/
├── components/
│   ├── JobTable.tsx          # Main job list table
│   ├── CreateJobModal.tsx    # Create job modal
│   ├── ViewJobModal.tsx      # View job details modal
│   └── JobStatusSelector.tsx # Status dropdown component
├── pages/
│   ├── index.tsx             # Main app page
│   └── NotFound.tsx          # 404 page
├── utils/
│   ├── api.ts                # Axios instance and API calls
│   └── constants.ts          # Status choices, pagination config
└── App.tsx                   # Root component
```

### Page Flow

```
┌─────────────────────────────────────────────────────────┐
│                    Job Management Dashboard               │
├─────────────────────────────────────────────────────────┤
│  [Create Job Button] ──→ Opens CreateJobModal            │
│                                                          │
│  ┌───────────────────────────────────────────────────┐  │
│  │  Job Table (Paginated)                            │  │
│  │  - Columns: Name | Status | Actions               │  │
│  │  - Each row:                                       │  │
│  │    * Status dropdown (CreateJobModal)              │  │
│  │    * Delete button                                 │  │
│  │    * Click → Opens ViewJobModal                    │  │
│  └───────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

### Performance Considerations

1. **Pagination**: Backend paginates results (default 100, max 1000)
2. **Frontend**: Virtual scrolling for large datasets
3. **Filtering**: Query parameters passed to backend for efficient filtering
4. **Sorting**: Backend handles sort order, frontend re-renders on response

**Scalability Strategy**: For millions of jobs, the backend uses PostgreSQL indexes on `created_at` and `status_type`. The API accepts `search` and `status` query params to filter before returning results.

---

## Docker Architecture

### Services

| Service | Image | Port | Description |
|---------|-------|------|-------------|
| backend | python:3.12-slim | 8000 | Django development server |
| frontend | node:20-alpine | 3000 | React dev server |
| db | postgres:16 | 5432 | PostgreSQL database |
| playwright | node:20-alpine | (no server) | E2E test runner |

### Docker Compose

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

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    depends_on:
      - backend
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

  playwright:
    build: ./testing
    depends_on:
      - backend
      - frontend
    networks:
      - app-network
```

---

## Makefile Commands

```makefile
.PHONY: build up stop clean test

build:
    docker compose build

up:
    docker compose up -d

stop:
    docker compose down

clean:
    docker compose down -v
    docker system prune -f

test:
    docker compose up -d --build playwright
    docker compose exec playwright npm test
    docker compose down playwright
```

---

## Directory Structure

```
job-mgmt-dashboard/
├── backend/
│   ├── manage.py
│   ├── django_project/
│   │   ├── settings/
│   │   ├── asgi.py
│   │   └── urls.py
│   └── jobs/
│       ├── models.py
│       ├── views.py
│       ├── serializers.py
│       ├── urls.py
│       └── tests/
├── frontend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── utils/
│   │   └── App.tsx
│   └── Dockerfile
├── database/
│   └── Dockerfile
├── testing/
│   ├── playwright.config.ts
│   ├── tests/
│   │   └── e2e/
│   │       └── job-management.spec.ts
│   └── Dockerfile
├── docker-compose.yml
├── Makefile
└── README.md
```

---

## API Implementation Details

### GET /api/jobs/

- Uses `LimitOffsetPaginator` with configurable limit
- Query params:
  - `page`: Page number (default: 1)
  - `limit`: Items per page (default: 100, max: 1000)
  - `status`: Filter by status type
  - `sort`: Sort field and direction (e.g., `-created_at`)
  - `search`: Filter by job name (case-insensitive)
- Returns paginated response with metadata

### POST /api/jobs/

- Validates `name` is non-empty string
- Auto-creates initial `JobStatus` with `PENDING` status
- Uses database transaction for consistency

### PATCH /api/jobs/{id}/

- Validates status_type is one of allowed values
- Performs atomic transaction:
  1. Begin transaction
  2. Create new `JobStatus` record
  3. Update `Job.current_status`
  4. Commit transaction
- On error, rollback transaction

### DELETE /api/jobs/{id}/

- Cascades to `JobStatus` records via `on_delete=models.CASCADE`
- Returns 404 if job not found
- Returns 400 if attempting to delete an active job (business logic)

### GET /api/jobs/{id}/

- Returns full job details including `status_history`
- `status_history` queries `JobStatus` in reverse timestamp order
- Limited to last 100 status entries to prevent large responses

---

## Frontend API Integration

### API Client Setup

```typescript
// frontend/src/utils/api.ts
import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const jobApi = {
  list: (params?: { page?: number; limit?: number; status?: string }) =>
    api.get('/jobs/', { params }),
  create: (name: string) => api.post('/jobs/', { name }),
  update: (id: number, status: string) =>
    api.patch(`/jobs/${id}/`, { status_type: status }),
  delete: (id: number) => api.delete(`/jobs/${id}/`),
  details: (id: number) => api.get(`/jobs/${id}/`),
};
```

### Component Integration

1. **JobTable**: Fetches jobs on mount, handles pagination state
2. **CreateJobModal**: Calls `jobApi.create()` on form submit
3. **JobStatusSelector**: Calls `jobApi.update()` on selection change
4. **ViewJobModal**: Calls `jobApi.details()` to fetch full job info

---

## Testing Strategy

### Backend Tests

- Located in `backend/jobs/tests/`
- Uses Django test framework
- Covers:
  - Model field validation
  - API endpoint behavior
  - Transaction handling
  - Pagination logic
  - Search/filter/sort functionality

### Frontend Tests

- Located in `frontend/src/` and `frontend/__tests__/`
- Uses React Testing Library + Vitest
- Tests:
  - JobTable renders correctly
  - CreateJobModal opens/closes
  - Form validation works
  - Status updates reflect in UI
  - Delete functionality works

### E2E Tests

- Located in `testing/tests/e2e/`
- Uses Playwright
- Test flow:
  1. Create new job
  2. Verify job appears in table
  3. Update job status
  4. Verify status change
  5. Open view modal and verify details
  6. Delete job
  7. Verify deletion

---

## Security Notes (Out of Scope)

This design intentionally excludes:
- Authentication/Authorization (for simplicity)
- CSRF protection (Django defaults)
- Network restrictions (should be added in production)

In production, add:
- JWT or session-based auth
- CORS restrictions
- Rate limiting
- HTTPS termination

---

## Performance Notes

- PostgreSQL indexes on `created_at`, `status_type`, and `job_id` (composite)
- Django queryset optimization with `select_related` and `prefetch_related`
- Frontend virtual scrolling for large tables
- API response caching (Redis recommended for production)

---

## Future Enhancements

1. Add WebSocket for real-time status updates
2. Implement job execution engine (Celery)
3. Add audit logging for status changes
4. Implement pagination on frontend with infinite scroll
5. Add export functionality (CSV/PDF)
