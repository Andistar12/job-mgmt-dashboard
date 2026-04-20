import logging
from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import generics, pagination
from rest_framework.response import Response
from rest_framework import permissions
from rest_framework.authentication import SessionAuthentication
from .models import Job, JobStatus
from .serializers import JobSerializer, JobDetailsSerializer

logger = logging.getLogger('jobs')


class JobPagination(pagination.PageNumberPagination):
    page_size = 100
    page_size_query_param = 'limit'
    max_page_size = 1000


class JobListCreateView(generics.ListCreateAPIView):
    """
    API endpoint to list and create jobs.

    GET: List all jobs (with filtering, search, and sorting)
    POST: Create a new job (auto-creates PENDING status)
    """
    queryset = Job.objects.all()
    serializer_class = JobSerializer
    pagination_class = JobPagination

    permission_classes = [permissions.AllowAny]
    authentication_classes = [SessionAuthentication]

    def get_queryset(self):
        queryset = super().get_queryset()
        status = self.request.query_params.get('status')
        search = self.request.query_params.get('search')
        sort = self.request.query_params.get('sort', '-created_at')

        logger.info(f"JobListCreateView.get_queryset - status={status}, search={search}, sort={sort}")

        if status:
            queryset = queryset.filter(current_status=status)
        if search:
            queryset = queryset.filter(name__icontains=search)
        if sort.startswith('-'):
            queryset = queryset.order_by(sort.lstrip('-'))
        else:
            queryset = queryset.order_by(sort)
        return queryset

    @transaction.atomic
    def perform_create(self, serializer):
        serializer.save()
        job = serializer.instance
        JobStatus.objects.create(
            job=job,
            status_type='PENDING',
        )
        logger.info(f"JobListCreateView.perform_create - created job {job.name} with PENDING status")


class JobUpdateView(generics.RetrieveUpdateAPIView):
    """
    API endpoint to update a job.

    GET: Get job information
    PATCH: Update job and create new status entry
    """
    queryset = Job.objects.all()
    serializer_class = JobSerializer

    permission_classes = [permissions.AllowAny]
    authentication_classes = [SessionAuthentication]

    @transaction.atomic
    def patch(self, request, *args, **kwargs):
        job = self.get_object()
        status_type = request.data.get('status_type')

        logger.info(f"JobUpdateView.patch - job={job.id}, status_type={status_type}")

        # Create new status entry for the status change
        if status_type:
            JobStatus.objects.create(job=job, status_type=status_type)
            job.current_status = status_type
            job.save(update_fields=['current_status', 'updated_at'])
            logger.info(f"JobUpdateView.patch - updated job {job.id} to status {status_type}")

        serializer = self.get_serializer(job)
        return Response({'status': 'success', 'data': serializer.data})

    def get(self, request, *args, **kwargs):
        """Override GET to return full details including status history."""
        job = self.get_object()
        from .models import JobStatus
        status_history = list(JobStatus.objects.filter(job=job).order_by('-timestamp')[:100])
        logger.info(f"JobUpdateView.get - job={job.id}, status_history_count={len(status_history)}")
        serializer = JobDetailsSerializer(job, context={'status_history': status_history})
        return Response(serializer.data)


class JobDestroyView(generics.DestroyAPIView):
    """
    API endpoint to delete a job.
    """
    queryset = Job.objects.all()

    permission_classes = [permissions.AllowAny]
    authentication_classes = [SessionAuthentication]

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()

        logger.info(f"JobDestroyView.destroy - deleting job {instance.id}")

        # Delete the Job instance. This triggers CASCADE delete of all JobStatus entries
        # due to on_delete=models.CASCADE in the JobStatus.job ForeignKey.
        instance.delete()
        logger.info(f"JobDestroyView.destroy - deleted job {instance.id}")
        return Response(status=204)


class JobDetailView(generics.RetrieveAPIView):
    """
    API endpoint to get detailed job information.

    GET: Get job details with status history
    """
    queryset = Job.objects.all()
    serializer_class = JobDetailsSerializer

    permission_classes = [permissions.AllowAny]
    authentication_classes = [SessionAuthentication]

    def get_serializer_context(self):
        context = super().get_serializer_context()
        job = self.get_object()
        context['status_history'] = list(JobStatus.objects.filter(
            job=job
        ).order_by('-timestamp'))
        logger.info(f"JobDetailView.get_serializer_context - job={job.id}")
        return context
