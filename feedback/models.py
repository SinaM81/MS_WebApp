from django.db import models
from patients.models import Patient

class Feedback(models.Model):
    FEEDBACK_TYPE_CHOICES = [
        ('content', 'Content'),
        ('system', 'System'),
        ('medication', 'Medication'),
        ('other', 'Other'),
    ]

    patient = models.ForeignKey(Patient, on_delete=models.SET_NULL, null=True, blank=True, related_name="feedbacks")
    feedback_type = models.CharField(max_length=20, choices=FEEDBACK_TYPE_CHOICES, default='other')
    message = models.TextField()
    rating = models.PositiveSmallIntegerField(null=True, blank=True)  # optional 1–5
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        user_info = self.patient if self.patient else "Anonymous"
        return f"Feedback by {user_info} - {self.feedback_type}"
