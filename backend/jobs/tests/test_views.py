"""
Tests for API views.
"""
from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from jobs.models import Job


class JobListCreateViewTests(APITestCase):
    """Tests for job list/create view."""

    def setUp(self):
        self.url = reverse('job-list')
        Job.objects.create(name='Job 1')
        Job.objects.create(name='Job 2')

    def test_get_jobs(self):
        """Test listing all jobs."""
        response = self.client.get(self.url)
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data['results']) == 2

    def test_post_job(self):
        """Test creating a new job."""
        response = self.client.post(
            self.url,
            {'name': 'New Job'},
            content_type='application/json'
        )
        assert response.status_code == status.HTTP_201_CREATED
        assert Job.objects.count() == 3

    def test_get_jobs_filtered_by_status(self):
        """Test filtering jobs by status."""
        Job.objects.create(name='Running Job', current_status='RUNNING')
        response = self.client.get(self.url, {'status': 'RUNNING'})
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data['results']) == 1


class JobUpdateDeleteViewTests(APITestCase):
    """Tests for job update/delete views."""

    def setUp(self):
        self.job = Job.objects.create(name='Test', current_status='COMPLETED')
        self.update_url = reverse('job-update', kwargs={'pk': self.job.id})
        self.delete_url = reverse('job-delete', kwargs={'pk': self.job.id})

    def test_patch_job(self):
        """Test updating job status."""
        response = self.client.patch(
            self.update_url,
            {'status_type': 'RUNNING'},
            content_type='application/json'
        )
        assert response.status_code == status.HTTP_200_OK
        self.job.refresh_from_db()
        assert self.job.current_status == 'RUNNING'

    def test_delete_job(self):
        """Test deleting a job."""
        response = self.client.delete(self.delete_url)
        assert response.status_code == status.HTTP_204_NO_CONTENT
        assert not Job.objects.filter(id=self.job.id).exists()


class JobPaginationTests(APITestCase):
    """Tests for pagination."""

    def setUp(self):
        self.url = reverse('job-list')
        Job.objects.create(name='Job 1')
        Job.objects.create(name='Job 2')

    def test_pagination(self):
        """Test pagination."""
        response = self.client.get(self.url, {'limit': 1})
        assert response.data['count'] == 2
        assert len(response.data['results']) == 1

    def test_get_jobs_not_found(self):
        """Test searching for non-existent job."""
        response = self.client.get(self.url, {'search': 'nonexistent'})
        assert response.data['count'] == 0

    def test_get_jobs_sorted(self):
        """Test sorting jobs."""
        response = self.client.get(self.url, {'sort': '-created_at'})
        assert response.data['results'][0]['id'] == Job.objects.last().id
