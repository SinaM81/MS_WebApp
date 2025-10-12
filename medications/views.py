from rest_framework import viewsets, permissions
from .models import Medication, MedicationReminder
from .serializers import MedicationSerializer, MedicationReminderSerializer

class MedicationViewSet(viewsets.ModelViewSet):
    serializer_class = MedicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # فقط داروهای بیمار لاگین‌شده رو برگردون
        return Medication.objects.filter(patient=self.request.user).order_by('-created_at')

    def perform_create(self, serializer):
        # در ایجاد، بیمار لاگین‌شده رو به‌صورت خودکار ست کن
        serializer.save(patient=self.request.user)


class MedicationReminderViewSet(viewsets.ModelViewSet):
    serializer_class = MedicationReminderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # فقط یادآورهای داروهای متعلق به بیمار لاگین‌شده
        return MedicationReminder.objects.filter(
            medication__patient=self.request.user
        ).order_by('reminder_time')
