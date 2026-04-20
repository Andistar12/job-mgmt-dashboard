"""
Tests for job details view.
"""
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from jobs.models import Job, JobStatus


class JobDetailViewTests(APITestCase):
    """Tests for job details view."""

    def setUp(self):
        self.job = Job.objects.create(name='Test Job')
        JobStatus.objects.create(job=self.job, status_type='PENDING')
        JobStatus.objects.create(job=self.job, status_type='RUNNING')
        self.url = reverse('job-details', kwargs={'pk': self.job.id})

    def test_get_job_details(self):
        """Test getting job details with status history."""
        response = self.client.get(self.url)
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data['status_history']) == 2

    def test_get_job_details_status_history_sorted(self):
        """Test that status history is sorted correctly."""
        response = self.client.get(self.url)
        history = response.data['status_history']
        assert len(history) == 2
        assert history[0]['timestamp'] > history[1]['timestamp']
