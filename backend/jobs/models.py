from django.db import models


class Job(models.Model):
    """
    Model representing a job in the system.
    """
    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('RUNNING', 'Running'),
        ('COMPLETED', 'Completed'),
        ('FAILED', 'Failed'),
    ]

    name = models.CharField(max_length=255)
    current_status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='PENDING'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Job'
        verbose_name_plural = 'Jobs'

    def __str__(self):
        return f"{self.name} ({self.current_status})"


class JobStatus(models.Model):
    """
    Model representing status history for a job.
    """
    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('RUNNING', 'Running'),
        ('COMPLETED', 'Completed'),
        ('FAILED', 'Failed'),
    ]

    job = models.ForeignKey(
        Job,
        on_delete=models.CASCADE,  # CASCADE: automatically deletes JobStatus when Job is deleted
        related_name='statuses',
        related_query_name='status'
    )
    status_type = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES
    )
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-timestamp']
        verbose_name = 'Job Status'
        verbose_name_plural = 'Job Statuses'
        unique_together = ['job', 'status_type', 'timestamp']

    def __str__(self):
        return f"Job {self.job.id}: {self.status_type} at {self.timestamp}"
