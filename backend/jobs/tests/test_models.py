"""
Tests for jobs models.
"""
from django.test import TestCase
from jobs.models import Job, JobStatus


class JobModelTests(TestCase):
    """Tests for Job model."""

    def setUp(self):
        self.job = Job.objects.create(name='Test Job')

    def test_job_creation(self):
        """Test creating a Job with default status."""
        job = Job.objects.create(name='Test Job')

        assert job.name == 'Test Job'
        assert job.current_status == 'PENDING'
        self.assertIsNotNone(job.created_at) # Autopopulated field
        self.assertIsNotNone(job.updated_at) # Autopopulated field

    def test_job_creation_with_status(self):
        """Test creating a Job with a specific status."""
        job = Job.objects.create(name='Test Job', current_status='RUNNING')

        assert job.current_status == 'RUNNING'

    def test_job_string_representation(self):
        """Test Job __str__ method."""
        job = Job.objects.create(name='Test Job', current_status='RUNNING')

        expected = f"{job.name} ({job.current_status})"
        assert str(job) == expected


class JobStatusModelTests(TestCase):
    """Tests for JobStatus model."""

    def setUp(self):
        self.job = Job.objects.create(name='Test Job')

    def test_job_status_creation(self):
        """Test creating a JobStatus entry."""
        status = JobStatus.objects.create(
            job=self.job,
            status_type='RUNNING'
        )

        assert status.job.id == self.job.id
        assert status.status_type == 'RUNNING'
        self.assertIsNotNone(status.timestamp) # Autopopulated field

    def test_job_status_default_values(self):
        """Test JobStatus default timestamp."""
        job = Job.objects.create(name='Test Job')

        status = JobStatus.objects.create(job=job, status_type='RUNNING')

        self.assertIsNotNone(status.timestamp) # Autopopulated field

    def test_job_status_list(self):
        """Test creating multiple status entries."""
        job = Job.objects.create(name='Test Job')

        statuses = []
        for status_type in ['PENDING', 'RUNNING', 'COMPLETED', 'FAILED']:
            status = JobStatus.objects.create(
                job=job,
                status_type=status_type
            )
            statuses.append(status)

        # Should have 4 statuses
        assert JobStatus.objects.filter(job=job).count() == 4

    def test_job_status_ordering(self):
        """Test that status entries are ordered by timestamp."""
        job = Job.objects.create(name='Test Job')

        # Create statuses in specific order
        statuses = [
            JobStatus.objects.create(job=job, status_type='PENDING'),
            JobStatus.objects.create(job=job, status_type='RUNNING'),
            JobStatus.objects.create(job=job, status_type='COMPLETED'),
        ]

        # Query should return in reverse chronological order
        ordered_statuses = list(job.statuses.all().order_by('-timestamp'))

        assert ordered_statuses[0].status_type == 'COMPLETED'
        assert ordered_statuses[-1].status_type == 'PENDING'

    def test_job_status_str_representation(self):
        """Test JobStatus __str__ method."""
        job = Job.objects.create(name='Test Job')
        status = JobStatus.objects.create(job=job, status_type='RUNNING')

        expected = f"Job {job.id}: {status.status_type} at {status.timestamp}"

        assert str(status) == expected
