from django.db import models
from patients.models import Patient
from datetime import datetime, timedelta, time
from django.utils import timezone


# ===============================================================
# Medication Model
# ===============================================================
class Medication(models.Model):
    """مدل داروهای مصرفی"""
    
    UNIT_CHOICES = [
        ('mg', 'mg'),
        ('ml', 'ml'),
        ('pill', 'Pill'),
        ('capsule', 'Capsule'),
        ('tablet', 'Tablet'),
        ('drop', 'Drop'),
    ]

    patient = models.ForeignKey(
        Patient, 
        on_delete=models.CASCADE, 
        related_name="medications"
    )
    drug_name = models.CharField(max_length=100)
    dose = models.FloatField()
    unit = models.CharField(max_length=50, choices=UNIT_CHOICES)
    frequency_hours = models.PositiveSmallIntegerField()
    start_date = models.DateField()
    end_date = models.DateField(null=True, blank=True)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    is_active = models.BooleanField(default=True)
    times_per_day = models.JSONField(default=list, blank=True)
    dosage_times = models.CharField(max_length=200, blank=True)

    class Meta:
        ordering = ['-is_active', 'drug_name']
        
    def __str__(self):
        return f"{self.drug_name} ({self.patient})"
    
    def get_next_dose_time(self):
        """محاسبه زمان دوز بعدی"""
        now = timezone.now()
        
        if self.frequency_hours:
            last_log = (MedicationLog.objects
                        .filter(medication=self, was_taken=True)
                        .order_by('-taken_at')
                        .first())
            
            if last_log:
                return last_log.taken_at + timedelta(hours=self.frequency_hours)
            else:
                if self.dosage_times:
                    times = self.dosage_times.split(',')
                    if times:
                        time_str = times[0].strip()
                        parts = time_str.split(':')
                        if len(parts) >= 2:
                            hour, minute = int(parts[0]), int(parts[1])
                            today = now.date()
                            first_dose = timezone.make_aware(
                                datetime.combine(today, time(hour, minute))
                            )
                            if first_dose <= now:
                                first_dose += timedelta(days=1)
                            return first_dose
                
                return now + timedelta(hours=self.frequency_hours)
        
        elif self.dosage_times:
            today = now.date()
            times = self.dosage_times.split(',')
            
            for time_str in times:
                try:
                    parts = time_str.strip().split(':')
                    if len(parts) >= 2:
                        hour, minute = int(parts[0]), int(parts[1])
                        dose_time = timezone.make_aware(
                            datetime.combine(today, time(hour, minute))
                        )
                        if dose_time > now:
                            return dose_time
                except (ValueError, IndexError):
                    continue
            
            if times:
                first_time = times[0].strip()
                parts = first_time.split(':')
                if len(parts) >= 2:
                    hour, minute = int(parts[0]), int(parts[1])
                    return timezone.make_aware(
                        datetime.combine(today + timedelta(days=1), time(hour, minute))
                    )
        
        return None
    
    def was_taken_today(self):
        """آیا امروز مصرف شده؟"""
        today = timezone.now().date()
        return self.logs.filter(
            taken_at__date=today,
            was_taken=True
        ).exists()


# ===============================================================
# Medication Reminder
# ===============================================================
class MedicationReminder(models.Model):
    medication = models.ForeignKey(
        Medication, 
        on_delete=models.CASCADE, 
        related_name="reminders"
    )
    reminder_time = models.DateTimeField()
    is_sent = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return f"Reminder for {self.medication.drug_name} at {self.reminder_time}"


# ===============================================================
# Medication Log
# ===============================================================
class MedicationLog(models.Model):
    medication = models.ForeignKey(
        Medication, 
        on_delete=models.CASCADE, 
        related_name="logs"
    )
    taken_at = models.DateTimeField(auto_now_add=True)
    was_taken = models.BooleanField(default=True)
    notes = models.CharField(max_length=200, blank=True)
    
    class Meta:
        ordering = ['-taken_at']
        
    def __str__(self):
        status = "مصرف شد" if self.was_taken else "فراموش شد"
        return f"{self.medication.drug_name} - {status} - {self.taken_at}"


# ===============================================================
# Push Subscription (برای نوتیفیکیشن)
# ===============================================================
class PushSubscription(models.Model):
    """ذخیره اشتراک Push Notification هر کاربر"""
    patient = models.ForeignKey(
        Patient,
        on_delete=models.CASCADE,
        related_name="push_subscriptions"
    )
    endpoint = models.TextField(unique=True)
    p256dh_key = models.CharField(max_length=255)
    auth_key = models.CharField(max_length=255)
    user_agent = models.CharField(max_length=500, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    is_active = models.BooleanField(default=True)
    last_used = models.DateTimeField(null=True, blank=True)

    class Meta:
        verbose_name = "Push Subscription"
        verbose_name_plural = "Push Subscriptions"

    def __str__(self):
        return f"{self.patient} - {self.endpoint[:50]}..."


# ===============================================================
# Notification Log (تاریخچه نوتیفیکیشن‌ها)
# ===============================================================
class NotificationLog(models.Model):
    """لاگ نوتیفیکیشن‌های ارسال شده"""
    
    TYPE_CHOICES = [
        ('medication', 'یادآوری دارو'),
        ('missed', 'دوز فراموش شده'),
        ('streak', 'گزارش روزانه'),
        ('system', 'سیستمی'),
        ('test', 'تست'),
    ]

    patient = models.ForeignKey(
        Patient,
        on_delete=models.CASCADE,
        related_name='notification_logs'
    )
    notification_type = models.CharField(
        max_length=20, 
        choices=TYPE_CHOICES,
        default='system'
    )
    title = models.CharField(max_length=255)
    body = models.TextField()
    data = models.JSONField(default=dict, blank=True)
    medication = models.ForeignKey(
        Medication,
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    sent_at = models.DateTimeField(auto_now_add=True)
    was_clicked = models.BooleanField(default=False)
    clicked_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-sent_at']
        verbose_name = "Notification Log"
        verbose_name_plural = "Notification Logs"

    def __str__(self):
        return f"{self.notification_type}: {self.title}"
