# exercises/views.py

from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.shortcuts import get_object_or_404
from django.db.models import Count, Avg, Q, Sum, F
from django.utils import timezone
from datetime import timedelta, date

from .models import (
    Exercise,
    ExerciseCategory,
    MuscleGroup,
    ExerciseImage,
    ExerciseProgram,
    ProgramExercise,
    UserExerciseLog
)

from .serializers import (
    ExerciseSerializer,
    ExerciseListSerializer,
    ExerciseCategorySerializer,
    MuscleGroupSerializer,
    ExerciseImageSerializer,
    ExerciseProgramSerializer,
    ProgramListSerializer,
    ProgramExerciseSerializer,
    UserExerciseLogSerializer
)


class ExerciseCategoryViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet برای دسته‌بندی ورزش‌ها"""
    queryset = ExerciseCategory.objects.filter(is_active=True)
    serializer_class = ExerciseCategorySerializer
    permission_classes = [AllowAny]
    
    def get_queryset(self):
        queryset = super().get_queryset()
        # اضافه کردن تعداد ورزش‌های هر دسته
        return queryset.annotate(
            exercise_count=Count('exercises', filter=Q(exercises__is_active=True))
        )
    
    @action(detail=True, methods=['get'])
    def exercises(self, request, pk=None):
        """دریافت ورزش‌های یک دسته‌بندی"""
        category = self.get_object()
        exercises = Exercise.objects.filter(
            category=category,
            is_active=True
        ).select_related('category').prefetch_related('muscle_groups')
        
        serializer = ExerciseListSerializer(exercises, many=True)
        return Response(serializer.data)


class MuscleGroupViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet برای گروه‌های عضلانی"""
    queryset = MuscleGroup.objects.all()
    serializer_class = MuscleGroupSerializer
    permission_classes = [AllowAny]
    
    @action(detail=True, methods=['get'])
    def exercises(self, request, pk=None):
        """دریافت ورزش‌های مرتبط با یک گروه عضلانی"""
        muscle_group = self.get_object()
        exercises = muscle_group.exercises.filter(is_active=True)
        serializer = ExerciseListSerializer(exercises, many=True)
        return Response(serializer.data)


class ExerciseViewSet(viewsets.ModelViewSet):
    """ViewSet برای مدیریت ورزش‌ها"""
    queryset = Exercise.objects.filter(is_active=True)
    permission_classes = [AllowAny]
    
    def get_serializer_class(self):
        if self.action == 'list':
            return ExerciseListSerializer
        return ExerciseSerializer
    
    def get_queryset(self):
        queryset = Exercise.objects.filter(is_active=True)\
            .select_related('category')\
            .prefetch_related('muscle_groups', 'images')
        
        # فیلتر بر اساس دسته‌بندی
        category = self.request.query_params.get('category', None)
        if category:
            queryset = queryset.filter(category_id=category)
        
        # فیلتر بر اساس سطح دشواری
        difficulty = self.request.query_params.get('difficulty', None)
        if difficulty:
            queryset = queryset.filter(difficulty=difficulty)
        
        # فیلتر بر اساس گروه عضلانی
        muscle_group = self.request.query_params.get('muscle_group', None)
        if muscle_group:
            queryset = queryset.filter(muscle_groups__id=muscle_group)
        
        # فیلتر ورزش‌های ویژه
        featured = self.request.query_params.get('featured', None)
        if featured and featured.lower() == 'true':
            queryset = queryset.filter(is_featured=True)
        
        # جستجو در عنوان و توضیحات
        search = self.request.query_params.get('search', None)
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) |
                Q(description__icontains=search)
            )
        
        return queryset.distinct()
    
    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def log(self, request, pk=None):
        """ثبت انجام ورزش توسط کاربر"""
        exercise = self.get_object()
        data = request.data.copy()
        data['exercise'] = exercise.id
        data['user'] = request.user.id
        
        serializer = UserExerciseLogSerializer(data=data, context={'request': request})
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['get'])
    def similar(self, request, pk=None):
        """دریافت ورزش‌های مشابه"""
        exercise = self.get_object()
        similar = Exercise.objects.filter(
            category=exercise.category,
            is_active=True
        ).exclude(id=exercise.id)[:5]
        
        serializer = ExerciseListSerializer(similar, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def upload_image(self, request, pk=None):
        """آپلود تصویر برای ورزش"""
        exercise = self.get_object()
        serializer = ExerciseImageSerializer(data=request.data)
        
        if serializer.is_valid():
            serializer.save(exercise=exercise)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ExerciseProgramViewSet(viewsets.ModelViewSet):
    """ViewSet برای برنامه‌های ورزشی"""
    queryset = ExerciseProgram.objects.filter(is_active=True)
    permission_classes = [AllowAny]
    
    def get_serializer_class(self):
        if self.action == 'list':
            return ProgramListSerializer
        return ExerciseProgramSerializer
    
    def get_queryset(self):
        queryset = ExerciseProgram.objects.filter(is_active=True)\
            .prefetch_related('exercises', 'program_exercises__exercise')\
            .annotate(exercise_count=Count('exercises'))
        
        # فیلتر بر اساس هدف
        goal = self.request.query_params.get('goal', None)
        if goal:
            queryset = queryset.filter(goal=goal)
        
        # فیلتر بر اساس سطح دشواری
        difficulty = self.request.query_params.get('difficulty', None)
        if difficulty:
            queryset = queryset.filter(difficulty=difficulty)
        
        # فیلتر برنامه‌های ویژه
        featured = self.request.query_params.get('featured', None)
        if featured and featured.lower() == 'true':
            queryset = queryset.filter(is_featured=True)
        
        # جستجو در عنوان و توضیحات
        search = self.request.query_params.get('search', None)
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) |
                Q(description__icontains=search)
            )
        
        return queryset.distinct()
    
    @action(detail=True, methods=['get'])
    def exercises(self, request, pk=None):
        """دریافت ورزش‌های یک برنامه"""
        program = self.get_object()
        serializer = ProgramExerciseSerializer(
            program.program_exercises.all().select_related('exercise'),
            many=True
        )
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def enroll(self, request, pk=None):
        """ثبت‌نام کاربر در برنامه"""
        program = self.get_object()
        # TODO: اگر مدل enrollment دارید، اینجا استفاده کنید
        return Response({
            'message': f'شما در برنامه «{program.title}» ثبت‌نام شدید.',
            'program_id': program.id
        })
    
    @action(detail=True, methods=['get'], permission_classes=[IsAuthenticated])
    def progress(self, request, pk=None):
        """پیشرفت کاربر در برنامه"""
        program = self.get_object()
        user = request.user
        
        logs = UserExerciseLog.objects.filter(
            user=user,
            program=program
        )
        
        total = logs.count()
        completed = logs.filter(completion_status='completed').count()
        completion_rate = round((completed / total) * 100, 2) if total > 0 else 0
        
        return Response({
            'program': program.title,
            'total_sessions': total,
            'completed_sessions': completed,
            'completion_rate': completion_rate
        })


class UserExerciseLogViewSet(viewsets.ModelViewSet):
    """ViewSet برای گزارش ورزش کاربران"""
    serializer_class = UserExerciseLogSerializer
    permission_classes = [AllowAny]  # موقتاً برای تست
    
    def get_queryset(self):
        if self.request.user.is_authenticated:
            return UserExerciseLog.objects.filter(
                user=self.request.user
            ).select_related('exercise', 'program')
        return UserExerciseLog.objects.none()
    
    def perform_create(self, serializer):
        if self.request.user.is_authenticated:
            serializer.save(user=self.request.user)
    
    @action(detail=False, methods=['get'])
    def statistics(self, request):
        """آمار کامل فعالیت‌های ورزشی کاربر"""
        # برای کاربران غیر احراز هویت شده، آمار خالی برمی‌گردانیم
        if not request.user.is_authenticated:
            return Response({
                'overview': {
                    'total_sessions': 0,
                    'total_duration_minutes': 0,
                    'total_calories_burned': 0,
                    'total_exercises': 0,
                    'average_intensity': 0,
                },
                'streaks': {
                    'current_streak_days': 0,
                    'longest_streak_days': 0,
                    'last_workout_date': None,
                },
                'recent_activities': [],
                'favorite_exercises': [],
                'weekly_stats': {
                    'sessions': 0,
                    'duration_minutes': 0,
                    'calories': 0,
                },
                'monthly_progress': []
            })
        
        user = request.user
        today = timezone.now().date()
        week_ago = today - timedelta(days=7)
        month_ago = today - timedelta(days=30)
        
        # آمار کلی
        all_logs = UserExerciseLog.objects.filter(user=user)
        overview_stats = all_logs.aggregate(
            total_sessions=Count('id'),
            total_duration=Sum('duration_seconds'),
            avg_intensity=Avg('intensity_score')
        )
        
        # محاسبه کالری سوزانده شده
        total_calories = sum(
            log.exercise.calories_burned or 0 
            for log in all_logs.select_related('exercise')
        )
        
        # آمار هفتگی
        weekly_logs = all_logs.filter(performed_at__date__gte=week_ago)
        weekly_stats = weekly_logs.aggregate(
            sessions=Count('id'),
            duration=Sum('duration_seconds')
        )
        weekly_calories = sum(
            log.exercise.calories_burned or 0 
            for log in weekly_logs.select_related('exercise')
        )
        
        # محاسبه streak
        current_streak = self.calculate_streak(user)
        
        # ورزش‌های محبوب
        favorite_exercises = all_logs.values(
            'exercise__id',
            'exercise__title'
        ).annotate(
            count=Count('id')
        ).order_by('-count')[:5]
        
        # فعالیت‌های اخیر
        recent_activities = UserExerciseLogSerializer(
            all_logs.order_by('-performed_at')[:5],
            many=True
        ).data
        
        # پیشرفت ماهانه (تعداد جلسات در هر هفته از ماه گذشته)
        monthly_progress = []
        for week in range(4):
            week_start = month_ago + timedelta(weeks=week)
            week_end = week_start + timedelta(days=7)
            week_sessions = all_logs.filter(
                performed_at__date__gte=week_start,
                performed_at__date__lt=week_end
            ).count()
            monthly_progress.append({
                'week': week + 1,
                'sessions': week_sessions,
                'start_date': week_start,
                'end_date': week_end
            })
        
        return Response({
            'overview': {
                'total_sessions': overview_stats['total_sessions'] or 0,
                'total_duration_minutes': round((overview_stats['total_duration'] or 0) / 60, 1),
                'total_calories_burned': total_calories,
                'total_exercises': Exercise.objects.filter(
                    user_logs__user=user
                ).distinct().count(),
                'average_intensity': round(overview_stats['avg_intensity'] or 0, 1),
            },
            'streaks': {
                'current_streak_days': current_streak,
                'longest_streak_days': self.calculate_longest_streak(user),
                'last_workout_date': all_logs.order_by('-performed_at').first().performed_at.date() if all_logs.exists() else None,
            },
            'recent_activities': recent_activities,
            'favorite_exercises': list(favorite_exercises),
                        'weekly_stats': {
                'sessions': weekly_stats['sessions'] or 0,
                'duration_minutes': round((weekly_stats['duration'] or 0) / 60, 1),
                'calories': weekly_calories,
            },
            'monthly_progress': monthly_progress
        })

    def calculate_streak(self, user):
        """محاسبه streak فعلی کاربر (چند روز پشت سر هم ورزش کرده)"""
        logs = (
            UserExerciseLog.objects.filter(user=user)
            .values_list('performed_at', flat=True)
            .order_by('-performed_at')
        )
        if not logs:
            return 0
        current_streak = 1
        last_date = logs[0].date()
        for dt in logs[1:]:
            delta = (last_date - dt.date()).days
            if delta == 1:
                current_streak += 1
                last_date = dt.date()
            elif delta > 1:
                break
        return current_streak

    def calculate_longest_streak(self, user):
        """طولانی‌ترین streak کاربر"""
        logs = (
            UserExerciseLog.objects.filter(user=user)
            .values_list('performed_at', flat=True)
            .order_by('performed_at')
        )
        if not logs:
            return 0
        streaks = []
        current = 1
        for i in range(1, len(logs)):
            delta = (logs[i].date() - logs[i - 1].date()).days
            if delta == 1:
                current += 1
            elif delta > 1:
                streaks.append(current)
                current = 1
        streaks.append(current)
        return max(streaks)
