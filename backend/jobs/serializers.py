from rest_framework import serializers
from .models import Job, JobStatus


class JobStatusSerializer(serializers.ModelSerializer):
    """Serializer for JobStatus model."""

    class Meta:
        model = JobStatus
        fields = ['id', 'status_type', 'timestamp']


class JobSerializer(serializers.ModelSerializer):
    """Serializer for Job model with limited fields."""

    class Meta:
        model = Job
        fields = ['id', 'name', 'created_at', 'updated_at', 'current_status']


class JobDetailsSerializer(serializers.ModelSerializer):
    """Serializer for Job details with status history."""

    class Meta:
        model = Job
        fields = ['id', 'name', 'created_at', 'updated_at', 'current_status']

    def to_representation(self, instance):
        representation = super().to_representation(instance)
        # Add status history using related_name from model - serialize to dicts
        status_list = JobStatus.objects.filter(job=instance).order_by('-timestamp')
        representation['status_history'] = [
            {'id': s.id, 'job': s.job.id, 'status_type': s.status_type, 'timestamp': s.timestamp}
            for s in status_list
        ]
        return representation
