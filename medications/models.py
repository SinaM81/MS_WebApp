from django.db import models
from patients.models import Patient

class Medication(models.Model):
    UNIT_CHOICES = [
        ('mg', 'mg'),
        ('ml', 'ml'),
        ('pill', 'Pill'),
        ('capsule', 'Capsule'),
    ]

    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name="medications")
    drug_name = models.CharField(max_length=100)
    dose = models.FloatField()
    unit = models.CharField(max_length=50, choices=UNIT_CHOICES)
    frequency_hours = models.PositiveSmallIntegerField()  # every N hours
    start_date = models.DateField()
    end_date = models.DateField(null=True, blank=True)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.drug_name} ({self.patient})"


class MedicationReminder(models.Model):
    medication = models.ForeignKey(Medication, on_delete=models.CASCADE, related_name="reminders")
    reminder_time = models.DateTimeField()  # 🔹 بهتر از TimeField، چون هر یادآور برای تاریخ خاصی هست
    is_sent = models.BooleanField(default=False)  # 🔹 برای کنترل ارسال نوتیف
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return f"Reminder for {self.medication.drug_name} at {self.reminder_time}"
