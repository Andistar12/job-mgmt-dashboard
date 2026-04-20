# User Story 06: Backend Unit Tests

## Story
**As a** developer
**I want** comprehensive unit tests for backend code
**So that** bugs are caught early and code quality is maintained

## Acceptance Criteria
- [ ] Unit tests in `backend/jobs/tests/`
- [ ] Test models and data creation
- [ ] Test API endpoints (list, create, update, delete, details)
- [ ] Test pagination logic
- [ ] Test filtering by status
- [ ] Test sorting functionality
- [ ] Test search functionality
- [ ] Test transaction handling on PATCH
- [ ] Test cascading deletes
- [ ] All tests pass successfully
- [ ] Test coverage > 80%

## Context
- Use Django's built-in test framework
- Use pytest-django for test discovery
- Run tests via `make test` in CI/CD
- Tests must be self-contained and deterministic

## Implementation Steps

### 1. Create Test Directory Structure
```bash
mkdir -p backend/jobs/tests
```

### 2. Create Base Test Case

```python
# backend/jobs/tests/test_models.py
from django.test import TestCase
from django.contrib.auth.models import User
from jobs.models import Job, JobStatus


class JobModelTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user('testuser', 'test@example.com')

    def test_job_creation(self):
        job = Job.objects.create(name='Test Job')
        self.assertEqual(job.name, 'Test Job')
        self.assertEqual(job.current_status, 'PENDING')
        self.assertIsNotNone(job.created_at)
        self.assertIsNotNone(job.updated_at)

    def test_job_status_choices(self):
        job = Job.objects.create(name='Test Job')
        for status in ['PENDING', 'RUNNING', 'COMPLETED', 'FAILED']:
            self.assertIn(status, job.STATUS_CHOICES)

    def test_job_status_update(self):
        job = Job.objects.create(name='Test Job')
        job.current_status = 'RUNNING'
        job.save()
        job.refresh_from_db()
        self.assertEqual(job.current_status, 'RUNNING')


class JobStatusModelTests(TestCase):
    def setUp(self):
        self.job = Job.objects.create(name='Test Job')

    def test_jobstatus_creation(self):
        status = JobStatus.objects.create(job=self.job, status_type='PENDING')
        self.assertEqual(status.job, self.job)
        self.assertEqual(status.status_type, 'PENDING')
        self.assertIsNotNone(status.timestamp)

    def test_jobstatus_timestamp_auto_now(self):
        job = Job.objects.create(name='Test Job')
        status1 = JobStatus.objects.create(job=job, status_type='PENDING')
        sleep(0.1)
        status2 = JobStatus.objects.create(job=job, status_type='RUNNING')
        self.assertLess(status1.timestamp, status2.timestamp)


class JobCascadingDeleteTests(TestCase):
    def test_jobstatus_cascades_on_job_delete(self):
        job = Job.objects.create(name='Test Job')
        JobStatus.objects.create(job=job, status_type='PENDING')
        JobStatus.objects.create(job=job, status_type='RUNNING')

        job.delete()

        self.assertFalse(JobStatus.objects.filter(job=job).exists())


class JobQuerySetTests(TestCase):
    def test_filter_by_status(self):
        Job.objects.create(name='Running Job', current_status='RUNNING')
        Job.objects.create(name='Pending Job', current_status='PENDING')

        jobs = Job.objects.filter(current_status='RUNNING')
        self.assertEqual(jobs.count(), 1)
        self.assertEqual(jobs[0].name, 'Running Job')

    def test_sort_by_created_at(self):
        job1 = Job.objects.create(name='Job 1')
        job2 = Job.objects.create(name='Job 2')

        jobs = Job.objects.order_by('-created_at')
        self.assertEqual(jobs[0].id, job2.id)
        self.assertEqual(jobs[1].id, job1.id)

    def test_search_by_name(self):
        Job.objects.create(name='ML Model Training')
        Job.objects.create(name='Fluid Dynamics Simulation')

        jobs = Job.objects.filter(name__icontains='ML')
        self.assertEqual(jobs.count(), 1)
        self.assertEqual(jobs[0].name, 'ML Model Training')
```

### 3. Create API View Tests

```python
# backend/jobs/tests/test_views.py
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from jobs.models import Job, JobStatus


class JobListCreateViewTests(APITestCase):
    def setUp(self):
        self.url = reverse('api:job-list')
        self.job1 = Job.objects.create(name='Job 1')
        self.job2 = Job.objects.create(name='Job 2')

    def test_get_jobs(self):
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data['results']), 2)

    def test_post_job(self):
        data = {'name': 'New Job'}
        response = self.client.post(self.url, data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Job.objects.count(), 3)

    def test_get_jobs_filtered_by_status(self):
        Job.objects.create(name='Running Job', current_status='RUNNING')
        response = self.client.get(self.url, {'status': 'RUNNING'})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data['results']), 1)

    def test_get_jobs_sorted(self):
        response = self.client.get(self.url, {'sort': '-created_at'})
        self.assertEqual(response.data['results'][0]['id'], self.job2.id)

    def test_pagination(self):
        response = self.client.get(self.url, {'page': 1, 'limit': 1})
        self.assertEqual(response.data['count'], 2)
        self.assertEqual(len(response.data['results']), 1)

    def test_get_jobs_not_found(self):
        response = self.client.get(self.url, {'search': 'nonexistent'})
        self.assertEqual(response.data['count'], 0)
```

### 4. Create Update Delete View Tests

```python
# backend/jobs/tests/test_update_delete.py
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from jobs.models import Job


class JobUpdateViewTests(APITestCase):
    def setUp(self):
        self.job = Job.objects.create(name='Job 1', current_status='PENDING')
        self.url = reverse('api:job-update', kwargs={'pk': self.job.id})

    def test_patch_job(self):
        data = {'status_type': 'RUNNING'}
        response = self.client.patch(self.url, data, content_type='application/json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.job.refresh_from_db()
        self.assertEqual(self.job.current_status, 'RUNNING')

    def test_patch_job_creates_status_entry(self):
        response = self.client.patch(self.url, {'status_type': 'RUNNING'})
        self.assertEqual(JobStatus.objects.filter(job=self.job).count(), 2)


class JobDeleteViewTests(APITestCase):
    def setUp(self):
        self.job = Job.objects.create(name='Job 1', current_status='PENDING')
        self.url = reverse('api:job-delete', kwargs={'pk': self.job.id})

    def test_delete_job(self):
        response = self.client.delete(self.url)
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Job.objects.filter(id=self.job.id).exists())

    def test_delete_job_not_found(self):
        response = self.client.delete('/api/jobs/999/', content_type='application/json')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
```

### 5. Create Job Details View Tests

```python
# backend/jobs/tests/test_details_view.py
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from jobs.models import Job, JobStatus


class JobDetailViewTests(APITestCase):
    def setUp(self):
        self.job = Job.objects.create(name='Test Job')
        JobStatus.objects.create(job=self.job, status_type='PENDING')
        JobStatus.objects.create(job=self.job, status_type='RUNNING')
        self.url = reverse('api:job-details', kwargs={'pk': self.job.id})

    def test_get_job_details(self):
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['name'], 'Test Job')
        self.assertEqual(len(response.data['status_history']), 2)

    def test_get_job_details_status_history_sorted(self):
        response = self.client.get(self.url)
        history = response.data['status_history']
        self.assertGreater(history[0]['timestamp'], history[1]['timestamp'])
```

### 6. Create Makefile Test Target

```makefile
test:
	docker compose up -d --build backend
	docker compose exec backend python manage.py test
	docker compose down backend
```

## Test Verification

### Run tests to verify:
```bash
# Build and run
docker compose build backend
docker compose up -d backend db

# Run tests
docker compose exec backend python manage.py test

# View test coverage
docker compose exec backend coverage report

# View test output
docker compose logs backend | grep -i test
```

---
**Status**: Pending
**Points**: 2
