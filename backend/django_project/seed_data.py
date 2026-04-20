from django.core.management import call_command
from django.db import connection

# Run migrations
old_settings = {
    'stdout': None,
    'stderr': None,
    'stdin': None,
}
call_command('migrate', verbosity=0)

# Create initial job
from jobs.models import Job
job, _ = Job.objects.get_or_create(
    name="Initial Job",
    status_type="PENDING",
    created_at="2025-01-01T00:00:00Z"
)
