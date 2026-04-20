"""
Management command to initialize the database with sample data.
"""
from django.core.management.base import BaseCommand
from jobs.models import Job, JobStatus


class Command(BaseCommand):
    help = 'Initialize the database with sample data.'

    def handle(self, *args, **options):
        """Create sample data for the database."""
        # Check if database is already initialized
        if Job.objects.exists():
            self.stdout.write(self.style.SUCCESS('Database already initialized.'))
            return

        # Create sample jobs
        jobs = [
            Job(name='Test Job 1', current_status='PENDING'),
            Job(name='Test Job 2', current_status='RUNNING'),
            Job(name='Test Job 3', current_status='COMPLETED'),
            Job(name='Failed Job', current_status='FAILED'),
        ]

        for job in jobs:
            job.save()

        # Create status history for each job
        for job in jobs:
            JobStatus.objects.create(
                job=job,
                status_type='PENDING'
            )
            JobStatus.objects.create(
                job=job,
                status_type=job.current_status
            )

        self.stdout.write(
            self.style.SUCCESS(
                f'Successfully created {Job.objects.count()} sample jobs with status history.'
            )
        )
