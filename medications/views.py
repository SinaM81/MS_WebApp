from rest_framework import viewsets, permissions, status
from rest_framework.decorators import api_view, action, permission_classes
from rest_framework.response import Response
from datetime import datetime, timedelta
from django.utils import timezone
from django.db.models import Count, Q

from .models import (
    Medication, 
    MedicationReminder, 
    MedicationLog,
    PushSubscription,
    NotificationLog
)
from .serializers import (
    MedicationSerializer, 
    MedicationReminderSerializer, 
    MedicationLogSerializer,
    PushSubscriptionSerializer,
    NotificationLogSerializer
)


# ===============================================================
# Medication ViewSet
# ===============================================================
class MedicationViewSet(viewsets.ModelViewSet):
    serializer_class = MedicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        """فقط داروهای بیمار فعلی"""
        try:
            patient = self.request.user
            return Medication.objects.filter(patient=patient).order_by('-is_active', '-created_at')
        except:
            return Medication.objects.none()

    def perform_create(self, serializer):
        """ست کردن patient هنگام ایجاد"""
        serializer.save(patient=self.request.user)
    
    @action(detail=True, methods=['post'])
    def take_medication(self, request, pk=None):
        """ثبت مصرف دارو"""
        medication = self.get_object()
        
        today = timezone.now().date()
        existing_log = MedicationLog.objects.filter(
            medication=medication,
            taken_at__date=today,
            was_taken=True
        ).exists()
        
        if existing_log:
            return Response(
                {'message': 'این دارو قبلا برای امروز ثبت شده است'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        log = MedicationLog.objects.create(
            medication=medication,
            was_taken=True,
            notes=request.data.get('notes', '')
        )
        
        return Response({
            'message': 'دارو با موفقیت ثبت شد',
            'log_id': log.id,
            'taken_at': log.taken_at
        })
    
    @action(detail=True, methods=['post'])
    def skip_medication(self, request, pk=None):
        """ثبت عدم مصرف دارو"""
        medication = self.get_object()
        
        log = MedicationLog.objects.create(
            medication=medication,
            was_taken=False,
            notes=request.data.get('reason', 'دلیلی ذکر نشده')
        )
        
        return Response({
            'message': 'عدم مصرف دارو ثبت شد',
            'log_id': log.id
        })
    
    @action(detail=False, methods=['get'])
    def today_medications(self, request):
        """لیست داروهای امروز"""
        try:
            patient = request.user
            today = timezone.now().date()
            
            medications = Medication.objects.filter(
                patient=patient,
                is_active=True,
                start_date__lte=today
            ).exclude(end_date__lt=today)
            
            data = []
            for med in medications:
                next_time = med.get_next_dose_time()
                data.append({
                    'id': med.id,
                    'name': med.drug_name,
                    'dose': f"{med.dose} {med.get_unit_display()}",
                    'frequency': f"هر {med.frequency_hours} ساعت",
                    'taken_today': med.was_taken_today(),
                    'next_dose': next_time.isoformat() if next_time else None
                })
            
            return Response(data)
        except Exception as e:
            return Response({'error': str(e)}, status=500)


# ===============================================================
# Medication Reminder ViewSet
# ===============================================================
class MedicationReminderViewSet(viewsets.ModelViewSet):
    serializer_class = MedicationReminderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        try:
            patient = self.request.user
            return MedicationReminder.objects.filter(
                medication__patient=patient
            ).order_by('reminder_time')
        except:
            return MedicationReminder.objects.none()


# ===============================================================
# Helper Functions
# ===============================================================
def calculate_streak(patient):
    """محاسبه روزهای متوالی مصرف دارو"""
    today = timezone.now().date()
    streak = 0
    
    for i in range(30):
        check_date = today - timedelta(days=i)
        
        medications = patient.medications.filter(
            is_active=True,
            start_date__lte=check_date
        ).exclude(end_date__lt=check_date)
        
        if not medications.exists():
            if i == 0:
                continue
            else:
                break
        
        all_taken = True
        for med in medications:
            if not med.logs.filter(
                taken_at__date=check_date,
                was_taken=True
            ).exists():
                all_taken = False
                break
        
        if all_taken:
            streak += 1
        elif i > 0:
            break
    
    return streak


# ===============================================================
# Dashboard API
# ===============================================================
@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def medication_dashboard(request):
    """API endpoint برای داشبورد دارو"""
    try:
        patient = request.user
    except:
        return Response({'error': 'پروفایل بیمار یافت نشد'}, status=404)
    
    now = timezone.now()
    today = now.date()
    
    active_medications = patient.medications.filter(
        is_active=True,
        start_date__lte=today
    ).exclude(end_date__lt=today)
    
    # محاسبه داروی بعدی
    next_medication = None
    min_time = None
    
    for med in active_medications:
        try:
            next_time = med.get_next_dose_time()
            if next_time and (min_time is None or next_time < min_time):
                min_time = next_time
                
                time_diff = next_time - now
                hours = int(time_diff.total_seconds() // 3600)
                minutes = int((time_diff.total_seconds() % 3600) // 60)
                
                if time_diff.total_seconds() < 0:
                    time_remaining = "گذشته"
                elif hours > 0:
                    time_remaining = f"{hours} ساعت و {minutes} دقیقه"
                else:
                    time_remaining = f"{minutes} دقیقه"
                
                next_medication = {
                    'id': med.id,
                    'name': med.drug_name,
                    'dose': f"{med.dose} {med.get_unit_display()}",
                    'time': next_time.isoformat(),
                    'time_remaining': time_remaining,
                    'is_overdue': time_diff.total_seconds() < 0
                }
        except Exception as e:
            print(f"Error calculating next dose for {med.drug_name}: {e}")
    
    # محاسبه آمار پایبندی
    total_expected = 0
    taken_count = 0
    
    for day in range(7):
        check_date = today - timedelta(days=day)
        daily_meds = patient.medications.filter(
            is_active=True,
            start_date__lte=check_date
        ).exclude(end_date__lt=check_date)
        
        for med in daily_meds:
            total_expected += 1
            if med.logs.filter(
                taken_at__date=check_date,
                was_taken=True
            ).exists():
                taken_count += 1
    
    adherence_rate = (taken_count / total_expected * 100) if total_expected > 0 else 100
    
    # داروهای امروز
    todays_medications = []
    for med in active_medications:
        todays_medications.append({
            'id': med.id,
            'name': med.drug_name,
            'dose': f"{med.dose} {med.get_unit_display()}",
            'frequency': f"هر {med.frequency_hours} ساعت",
            'taken_today': med.was_taken_today(),
            'times_per_day': med.times_per_day or [],
            'notes': med.notes
        })
    
    total_logs = MedicationLog.objects.filter(
        medication__patient=patient
    ).count()
    
    missed_today = active_medications.count() - len([m for m in todays_medications if m['taken_today']])
    
    return Response({
        'next_medication': next_medication,
        'todays_medications': todays_medications,
        'statistics': {
            'adherence_rate': round(adherence_rate, 1),
            'streak_days': calculate_streak(patient),
            'total_active': active_medications.count(),
            'taken_today': len([m for m in todays_medications if m['taken_today']]),
            'missed_today': missed_today,
            'total_logs': total_logs
        },
        'last_update': now.isoformat()
    })


# ===============================================================
# Push Notification Views
# ===============================================================
@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def subscribe_push(request):
    """ثبت اشتراک Push Notification"""
    data = request.data
    
    try:
        patient = request.user
        
        endpoint = data.get('endpoint')
        keys = data.get('keys', {})
        p256dh = keys.get('p256dh')
        auth = keys.get('auth')
        
        if not all([endpoint, p256dh, auth]):
            return Response(
                {'error': 'اطلاعات subscription ناقص است'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        subscription, created = PushSubscription.objects.update_or_create(
            endpoint=endpoint,
            defaults={
                'patient': patient,
                'p256dh_key': p256dh,
                'auth_key': auth,
                'user_agent': request.META.get('HTTP_USER_AGENT', ''),
                'is_active': True
            }
        )
        
        return Response({
            'message': 'اشتراک نوتیفیکیشن فعال شد',
            'created': created,
            'subscription_id': subscription.id
        }, status=status.HTTP_201_CREATED)
        
    except Exception as e:
        return Response(
            {'error': str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def unsubscribe_push(request):
    """لغو اشتراک Push Notification"""
    endpoint = request.data.get('endpoint')
    
    if endpoint:
        PushSubscription.objects.filter(
            patient=request.user,
            endpoint=endpoint
        ).update(is_active=False)
    
    return Response({'message': 'اشتراک لغو شد'})


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def notification_history(request):
    """تاریخچه نوتیفیکیشن‌ها"""
    notifications = NotificationLog.objects.filter(
        patient=request.user
    )[:50]
    
    serializer = NotificationLogSerializer(notifications, many=True)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def mark_notification_clicked(request, notification_id):
    """ثبت کلیک روی نوتیفیکیشن"""
    try:
        notification = NotificationLog.objects.get(
            id=notification_id,
            patient=request.user
        )
        notification.was_clicked = True
        notification.clicked_at = timezone.now()
        notification.save()
        return Response({'message': 'ثبت شد'})
    except NotificationLog.DoesNotExist:
        return Response({'error': 'یافت نشد'}, status=404)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def test_notification(request):
    """تست ارسال نوتیفیکیشن"""
    try:
        patient = request.user
        
        # ذخیره لاگ تست
        NotificationLog.objects.create(
            patient=patient,
            notification_type='test',
            title='🔔 تست نوتیفیکیشن',
            body='اگر این پیام را می‌بینید، نوتیفیکیشن درست کار می‌کند!',
            data={'type': 'test', 'url': '/'}
        )
        
        # TODO: ارسال واقعی با pywebpush (نیاز به HTTPS)
        # from .tasks import send_push_to_patient
        # success = send_push_to_patient(patient, title, body, data)
        
        return Response({
            'success': True,
            'message': 'نوتیفیکیشن تست ثبت شد',
            'note': 'برای ارسال واقعی Push، نیاز به HTTPS و VAPID keys است'
        })
        
    except Exception as e:
        return Response({
            'success': False,
            'error': str(e)
        }, status=500)
