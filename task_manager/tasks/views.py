from rest_framework import generics
from .models import Task
from .serializers import TaskSerializer
from django.utils import timezone

class TaskListCreateView(generics.ListCreateAPIView):
    queryset = Task.objects.all()
    serializer_class = TaskSerializer

# New View for PATCH (Updating a task)
class TaskUpdateView(generics.RetrieveUpdateAPIView):
    queryset = Task.objects.all()
    serializer_class = TaskSerializer

    def perform_update(self, serializer):
        # Check if the request is marking the task as completed
        is_completed = self.request.data.get('is_completed', self.get_object().is_completed)
        
        if is_completed:
            # Set the current time if marking as done
            serializer.save(completed_at=timezone.now())
        else:
            # Clear the time if unmarking
            serializer.save(completed_at=None)