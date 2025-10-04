from django.db import models
from patients.models import Patient

class DailyLog(models.Model):
    MOOD_CHOICES = [
        ('very_good', 'Very Good'),
        ('good', 'Good'),
        ('medium', 'Medium'),
        ('bad', 'Bad'),
        ('very_bad', 'Very Bad'),
    ]

    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name="daily_logs")
    log_date = models.CharField(max_length=100, blank=True)
    mood = models.CharField(max_length=20, choices=MOOD_CHOICES)
    activity_level_score = models.PositiveSmallIntegerField()  # 1–10
    activity_note = models.TextField(blank=True)
    fatigue_level = models.PositiveSmallIntegerField()  # 1–10
    had_seizure = models.BooleanField(default=False)
    seizure_duration = models.CharField(max_length=50, blank=True)

    # CBT Fields
    sleep_quality = models.PositiveSmallIntegerField(null=True, blank=True)  # 1–10
    cognitive_thoughts_when_tired = models.TextField(blank=True)
    practical_exercises_done = models.TextField(blank=True)
    planning_notes = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-log_date']

    def __str__(self):
        return f"Daily Log for {self.patient} on {self.log_date}"
