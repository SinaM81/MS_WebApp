from django.db import models

class TherapyContent(models.Model):
    CONTENT_TYPE_CHOICES = [
        ('exercise', 'Exercise'),
        ('music', 'Music'),
    ]

    type = models.CharField(max_length=20, choices=CONTENT_TYPE_CHOICES)
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    file = models.FileField(upload_to="therapy/")
    duration = models.DurationField(null=True, blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.type} - {self.title}"
