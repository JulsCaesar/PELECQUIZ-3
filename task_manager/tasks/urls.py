# tasks/urls.py
from django.urls import path
from .views import TaskListCreateView, TaskUpdateView

urlpatterns = [
    path('api/tasks/', TaskListCreateView.as_view(), name='task-list-create'),
    path('api/tasks/<int:pk>/', TaskUpdateView.as_view(), name='task-update'),
]