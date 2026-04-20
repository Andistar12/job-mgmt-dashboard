# User Story 03: Implement API Endpoints

## Story
**As a** developer
**I want** RESTful API endpoints for CRUD operations
**So that** the frontend can interact with the backend

## Acceptance Criteria
- [ ] GET /api/jobs/ - List all jobs with pagination
- [ ] POST /api/jobs/ - Create new job
- [ ] PATCH /api/jobs/{id}/ - Update job status
- [ ] DELETE /api/jobs/{id}/ - Delete job
- [ ] GET /api/jobs/{id}/ - Get job details
- [ ] All endpoints return proper HTTP status codes
- [ ] Pagination implemented with page/limit params
- [ ] Filtering by status implemented
- [ ] Sorting by date implemented
- [ ] Search by job name implemented
- [ ] Unit tests for all endpoints pass

## Context
- API follows RESTful conventions
- Response format uses JSON
- Django REST Framework or plain Django views (prefer plain for simplicity)
- Proper error handling with meaningful messages
- Authentication not included (out of scope)

## Implementation Steps

### 1. Create Views

```python
# backend/jobs/views.py
from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import generics, pagination
from .models import Job, JobStatus
from .serializers import JobSerializer

class JobPagination(pagination.PageNumberPagination):
    page_size = 100
    page_size_query_param = 'limit'
    max_page_size = 1000

class JobListCreateView(generics.ListCreateAPIView):
    queryset = Job.objects.all()
    serializer_class = JobSerializer
    pagination_class = JobPagination

    def get_queryset(self):
        queryset = super().get_queryset()
        status = self.request.query_params.get('status')
        search = self.request.query_params.get('search')
        sort = self.request.query_params.get('sort', '-created_at')

        if status:
            queryset = queryset.filter(current_status=status)
        if search:
            queryset = queryset.filter(name__icontains=search)
        if sort.startswith('-'):
            queryset = queryset.order_by(sort.lstrip('-'))
        else:
            queryset = queryset.order_by(sort)

        return queryset

    def perform_create(self, serializer):
        serializer.save()
        # Auto-create initial status
        JobStatus.objects.create(
            job=serializer.validated_data['id'],
            status_type='PENDING',
        )

class JobUpdateView(generics.RetrieveUpdateAPIView):
    queryset = Job.objects.all()
    serializer_class = JobSerializer

    @transaction.atomic
    def patch(self, request, *args, **kwargs):
        job = self.get_object()
        status_type = request.data.get('status_type')

        # Create new status entry
        JobStatus.objects.create(
            job=job,
            status_type=status_type,
        )

        # Update job's current status
        job.current_status = status_type
        job.save(update_fields=['current_status', 'updated_at'])

        serializer = self.get_serializer(job)
        return self.respond({'status': 'success', 'data': serializer.data})

    def respond(self, *args, **kwargs):
        return self.respond_with_data(*args, **kwargs)

class JobDestroyView(generics.DestroyAPIView):
    queryset = Job.objects.all()

    def perform_destroy(self, instance):
        # Check if job is active (optional business logic)
        if instance.current_status in ['RUNNING', 'PENDING']:
            return Response(status=400, detail='Cannot delete active job')

        instance.delete()
        return Response(status=204)

class JobDetailView(generics.RetrieveAPIView):
    queryset = Job.objects.all()
    serializer_class = JobDetailsSerializer

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['status_history'] = JobStatus.objects.filter(
            job=self.get_object()
        ).order_by('-timestamp')[:100]
        return context
```

### 2. Create Serializers

```python
# backend/jobs/serializers.py
from rest_framework import serializers
from .models import Job, JobStatus

class JobSerializer(serializers.ModelSerializer):
    class Meta:
        model = Job
        fields = ['id', 'name', 'created_at', 'updated_at', 'current_status']

class JobDetailsSerializer(serializers.ModelSerializer):
    status_history = JobStatusSerializer(many=True, read_only=True)

    class Meta:
        model = Job
        fields = [
            'id', 'name', 'created_at', 'updated_at',
            'current_status', 'status_history',
        ]

class JobStatusSerializer(serializers.ModelSerializer):
    class Meta:
        model = JobStatus
        fields = ['id', 'status_type', 'timestamp']
```

### 3. Configure URLs

```python
# backend/jobs/urls.py
from django.urls import path
from .views import JobListCreateView, JobUpdateView, JobDestroyView, JobDetailView

urlpatterns = [
    path('', JobListCreateView.as_view(), name='job-list'),
    path('details/<int:pk>/', JobDetailView.as_view(), name='job-details'),
    path('<int:pk>/', JobUpdateView.as_view(), name='job-update'),
    path('<int:pk>/delete/', JobDestroyView.as_view(), name='job-delete'),
]

# backend/django_project/urls.py
from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('jobs.urls')),
]
```

### 4. Create Dockerfile for Backend
```dockerfile
FROM python:3.12-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["python", "manage.py", "runserver", "0.0.0.0:8000"]
```

### 5. Create requirements.txt
```txt
Django>=5.0,<6.0
djangorestframework>=3.14
gunicorn>=21.0
psycopg2-binary>=2.9
python-dotenv>=1.0
```

## Test Verification

### Run tests to verify:
```bash
# Start backend
docker compose up -d backend db

# Test GET /api/jobs/
curl http://localhost:8000/api/jobs/

# Test POST /api/jobs/
curl -X POST http://localhost:8000/api/jobs/ \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Job"}'

# Test PATCH /api/jobs/1/
curl -X PATCH http://localhost:8000/api/jobs/1/ \
  -H "Content-Type: application/json" \
  -d '{"status_type":"RUNNING"}'

# Test DELETE /api/jobs/1/
curl -X DELETE http://localhost:8000/api/jobs/1/

# Test GET /api/jobs/1/details
curl http://localhost:8000/api/jobs/1/details

# Run unit tests
docker compose exec backend python manage.py test
```

---
**Status**: Pending
**Points**: 3
