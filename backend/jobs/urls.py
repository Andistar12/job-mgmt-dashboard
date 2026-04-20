from django.urls import path
from .views import JobListCreateView, JobUpdateView, JobDestroyView, JobDetailView

urlpatterns = [
    path('jobs/', JobListCreateView.as_view(), name='job-list'),
    path('jobs/<int:pk>/', JobUpdateView.as_view(), name='job-update'),
    path('jobs/<int:pk>/delete/', JobDestroyView.as_view(), name='job-delete'),
    path('jobs/<int:pk>/details/', JobDetailView.as_view(), name='job-details'),
]
