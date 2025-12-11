# medications/tasks.py

import json
from datetime import timedelta
from django.utils import timezone
from django.conf import settings
from celery import shared_task
from pywebpush import webpush, WebPushException

from .models import Medication, MedicationReminder, PushSubscription, NotificationLog


def send_push_to_patient(patient, title, body, data=None, notification_type='system', medication=None):
    """
    ارسال Push Notification به یک بیمار
    
    Args:
        patient: آبجکت Patient
        title: عنوان نوتیفیکیشن
        body: متن نوتیفیکیشن
        data: دیتای اضافی (dict)
        notification_type: نوع نوتیفیکیشن
        medication: آبجکت Medication (اختیاری)
    
    Returns:
        bool: موفقیت در ارسال
    """
    subscriptions = PushSubscription.objects.filter(
        patient=patient,
        is_active=True
    )
    
    if not subscriptions.exists():
        return False
    
    payload = json.dumps({
        'title': title,
        'body': body,
        'icon': '/logo192.png',
        'badge': '/logo192.png',
        'vibrate': [200, 100, 200],
        'dir': 'rtl',
        'lang': 'fa',
        'tag': f'{notification_type}-{medication.id if medication else "general"}',
        'renotify': True,
        'requireInteraction': notification_type == 'medication',
        'data': {
            'type': notification_type,
            'url': data.get('url', '/medications') if data else '/medications',
            'medicationId': medication.id if medication else None,
            **(data or {})
        },
        'actions': [
            {'action': 'open', 'title': '📱 باز کردن'},
            {'action': 'dismiss', 'title': '❌ بستن'}
        ] if notification_type != 'medication' else [
            {'action': 'taken', 'title': '✅ مصرف کردم'},
            {'action': 'snooze', 'title': '⏰ ۱۰ دقیقه بعد'}
        ]
    })
    
    success_count = 0
    
    for subscription in subscriptions:
        try:
            webpush(
                subscription_info={
                    'endpoint': subscription.endpoint,
                    'keys': {
                        'p256dh': subscription.p256dh_key,
                        'auth': subscription.auth_key
                    }
                },
                data=payload,
                vapid_private_key=settings.VAPID_PRIVATE_KEY,
                vapid_claims={
                    'sub': f'mailto:{settings.VAPID_ADMIN_EMAIL}'
                }
            )
            
            # بروزرسانی زمان آخرین استفاده
            subscription.last_used = timezone.now()
            subscription.save(update_fields=['last_used'])
            
            success_count += 1
            
        except WebPushException as e:
            print(f"WebPush Error: {e}")
            # اگر subscription منقضی شده
            if e.response and e.response.status_code in [404, 410]:
                subscription.is_active = False
                subscription.save(update_fields=['is_active'])
        except Exception as e:
            print(f"Push Error: {e}")
    
    # ثبت لاگ
    if success_count > 0:
        NotificationLog.objects.create(
            patient=patient,
            notification_type=notification_type,
            title=title,
            body=body,
            data=data or {},
            medication=medication
        )
    
    return success_count > 0


@shared_task
def check_medication_reminders():
    """
    Task اصلی برای بررسی یادآورها
    این task باید هر دقیقه اجرا شود
    """
    now = timezone.now()
    
    # پنجره زمانی: 2 دقیقه قبل تا 1 دقیقه بعد
    window_start = now - timedelta(minutes=2)
    window_end = now + timedelta(minutes=1)
    
    # داروهای فعال
    active_medications = Medication.objects.filter(
        is_active=True,
        start_date__lte=now.date()
    ).exclude(
        end_date__lt=now.date()
    ).select_related('patient')
    
    notifications_sent = 0
    
    for medication in active_medications:
        try:
            next_dose = medication.get_next_dose_time()
            
            if next_dose and window_start <= next_dose <= window_end:
                # چک کردن که قبلاً برای این دوز ارسال نشده باشد
                already_sent = NotificationLog.objects.filter(
                    medication=medication,
                    notification_type='medication',
                    sent_at__gte=window_start
                ).exists()
                
                if not already_sent:
                    # زمان نمایش فارسی
                    time_str = next_dose.strftime('%H:%M')
                    
                    success = send_push_to_patient(
                        patient=medication.patient,
                        title=f'⏰ زمان مصرف {medication.drug_name}',
                        body=f'دوز: {medication.dose} {medication.get_unit_display()}\nساعت: {time_str}',
                        data={
                            'url': '/medications',
                            'medicationId': medication.id,
                            'doseTime': time_str
                        },
                        notification_type='medication',
                        medication=medication
                    )
                    
                    if success:
                        notifications_sent += 1
                        
                        # بروزرسانی MedicationReminder اگر وجود دارد
                        MedicationReminder.objects.filter(
                            medication=medication,
                            reminder_time__lte=now,
                            is_sent=False
                        ).update(is_sent=True)
                        
        except Exception as e:
            print(f"Error processing medication {medication.id}: {e}")
    
    return f"Sent {notifications_sent} notifications"


@shared_task
def check_missed_medications():
    """
    بررسی داروهای فراموش شده
    هر ساعت اجرا شود
    """
    now = timezone.now()
    today = now.date()
    
    active_medications = Medication.objects.filter(
        is_active=True,
        start_date__lte=today
    ).exclude(
        end_date__lt=today
    ).select_related('patient')
    
    for medication in active_medications:
        # اگر امروز مصرف نشده و از زمان دوز گذشته
        if not medication.was_taken_today():
            next_dose = medication.get_next_dose_time()
            
            # اگر زمان دوز گذشته (منفی شده)
            if next_dose and next_dose < now:
                hours_overdue = (now - next_dose).total_seconds() / 3600
                
                # فقط اگر بیش از 1 ساعت گذشته و هنوز نوتیفیکیشن missed نفرستادیم
                if hours_overdue > 1:
                    already_sent = NotificationLog.objects.filter(
                        medication=medication,
                        notification_type='missed',
                        sent_at__date=today
                    ).exists()
                    
                    if not already_sent:
                        send_push_to_patient(
                            patient=medication.patient,
                            title=f'⚠️ دارو فراموش شده!',
                            body=f'{medication.drug_name} را امروز مصرف نکرده‌اید',
                            data={
                                'url': '/medications',
                                'medicationId': medication.id
                            },
                            notification_type='missed',
                            medication=medication
                        )


@shared_task
def send_daily_summary():
    """
    ارسال خلاصه روزانه (ساعت 21:00)
    """
    from patients.models import Patient
    
    today = timezone.now().date()
    
    patients = Patient.objects.filter(
        medications__is_active=True
    ).distinct()
    
    for patient in patients:
        # داروهای امروز
        medications = patient.medications.filter(
            is_active=True,
            start_date__lte=today
        ).exclude(end_date__lt=today)
        
        total = medications.count()
        taken = sum(1 for m in medications if m.was_taken_today())
        
        if total > 0:
            percentage = int((taken / total) * 100)
            
            if taken == total:
                title = '🎉 آفرین! همه داروها مصرف شد'
                body = f'امروز {taken} دارو را به موقع مصرف کردید'
            elif taken > 0:
                title = f'📊 گزارش روزانه: {percentage}%'
                body = f'{taken} از {total} دارو مصرف شده'
            else:
                title = '⚠️ هشدار: داروها مصرف نشده'
                body = f'هیچ‌کدام از {total} داروی امروز مصرف نشده'
            
            send_push_to_patient(
                patient=patient,
                title=title,
                body=body,
                data={'url': '/daily-logs-history'},
                notification_type='streak'
            )
