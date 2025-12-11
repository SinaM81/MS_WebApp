# exercises/models.py
from django.db import models
from django.contrib.auth import get_user_model
from django.core.validators import MinValueValidator, MaxValueValidator
from django.utils import timezone

User = get_user_model()


class ExerciseCategory(models.Model):
    """دسته‌بندی ورزش‌ها"""
    
    CATEGORY_TYPES = [
        ('resistance', 'مقاومتی'),
        ('aquatic', 'آبی'),
        ('stretching', 'کششی'),
    ]
    
    name = models.CharField(max_length=100, verbose_name='نام دسته‌بندی')
    type_code = models.CharField(
        max_length=20, 
        choices=CATEGORY_TYPES,
        unique=True,
        verbose_name='نوع دسته‌بندی'
    )
    description = models.TextField(blank=True, verbose_name='توضیحات')
    icon = models.CharField(max_length=50, blank=True, help_text='نام آیکون برای نمایش')
    color = models.CharField(max_length=7, default='#2196F3', help_text='کد رنگ HEX')
    order = models.IntegerField(default=0, verbose_name='ترتیب نمایش')
    is_active = models.BooleanField(default=True, verbose_name='فعال')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['order', 'name']
        verbose_name = 'دسته‌بندی ورزش'
        verbose_name_plural = 'دسته‌بندی‌های ورزش'
    
    def __str__(self):
        return f"{self.get_type_code_display()} - {self.name}"


class MuscleGroup(models.Model):
    """گروه‌های عضلانی هدف"""
    name = models.CharField(max_length=100, verbose_name='نام گروه عضلانی')
    name_en = models.CharField(max_length=100, blank=True, verbose_name='نام انگلیسی')
    description = models.TextField(blank=True)
    
    class Meta:
        ordering = ['name']
        verbose_name = 'گروه عضلانی'
        verbose_name_plural = 'گروه‌های عضلانی'
    
    def __str__(self):
        return self.name


class Exercise(models.Model):
    """مدل اصلی ورزش"""
    
    DIFFICULTY_LEVELS = [
        ('beginner', 'مبتدی'),
        ('intermediate', 'متوسط'),
        ('advanced', 'پیشرفته'),
    ]
    
    # اطلاعات اصلی
    title = models.CharField(max_length=200, verbose_name='عنوان ورزش')
    category = models.ForeignKey(
        ExerciseCategory,
        on_delete=models.CASCADE,
        related_name='exercises',
        verbose_name='دسته‌بندی'
    )
    difficulty = models.CharField(
        max_length=20,
        choices=DIFFICULTY_LEVELS,
        default='beginner',
        verbose_name='سطح دشواری'
    )
    
    # محتوای ورزش
    description = models.TextField(verbose_name='توضیحات کامل')
    benefits = models.TextField(blank=True, verbose_name='فواید', help_text='فواید این ورزش برای MS')
    instructions = models.JSONField(
        default=list,
        verbose_name='دستورالعمل‌ها',
        help_text='لیستی از مراحل انجام ورزش'
    )
    
    # تصاویر
    main_image = models.ImageField(
        upload_to='exercises/main/',
        blank=True,
        null=True,
        verbose_name='تصویر اصلی'
    )
    
    
    video_embed_code = models.TextField(
        verbose_name='کد embed ویدیو',
        blank=True,
        null=True,
        help_text='کد iframe یا embed ویدیو آموزشی (از یوتیوب، آپارات و...)'
    )
    
    # گروه‌های عضلانی
    muscle_groups = models.ManyToManyField(
        MuscleGroup,
        blank=True,
        related_name='exercises',
        verbose_name='عضلات درگیر'
    )
    
    # پارامترهای تمرین
    duration_seconds = models.IntegerField(
        null=True,
        blank=True,
        verbose_name='مدت زمان (ثانیه)',
        help_text='برای ورزش‌های زمان‌دار مثل کشش'
    )
    repetitions = models.IntegerField(
        null=True,
        blank=True,
        verbose_name='تعداد تکرار'
    )
    sets = models.IntegerField(
        null=True,
        blank=True,
        verbose_name='تعداد ست'
    )
    rest_seconds = models.IntegerField(
        null=True,
        blank=True,
        verbose_name='استراحت بین ست‌ها (ثانیه)'
    )
    
    # نکات ایمنی و احتیاط
    precautions = models.TextField(
        blank=True,
        verbose_name='احتیاط‌ها',
        help_text='نکات ایمنی و موارد منع مصرف'
    )
    modifications = models.JSONField(
        default=list,
        blank=True,
        verbose_name='تغییرات پیشنهادی',
        help_text='راه‌های ساده‌تر یا سخت‌تر کردن ورزش'
    )
    
    # تجهیزات مورد نیاز
    equipment = models.CharField(
        max_length=200,
        blank=True,
        verbose_name='تجهیزات مورد نیاز'
    )
    
    # متادیتا
    calories_burned = models.IntegerField(
        null=True,
        blank=True,
        verbose_name='کالری مصرفی تقریبی'
    )
    is_featured = models.BooleanField(default=False, verbose_name='ورزش ویژه')
    is_active = models.BooleanField(default=True, verbose_name='فعال')
    order = models.IntegerField(default=0, verbose_name='ترتیب نمایش')
    
    # زمان‌ها
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    created_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='created_exercises'
    )
    
    class Meta:
        ordering = ['category', 'order', 'title']
        verbose_name = 'ورزش'
        verbose_name_plural = 'ورزش‌ها'
    
    def __str__(self):
        return f"{self.title} ({self.get_difficulty_display()})"
    
    @property
    def estimated_duration(self):
        """محاسبه زمان تقریبی انجام ورزش"""
        if self.duration_seconds:
            return self.duration_seconds
        elif self.sets and self.repetitions:
            # تخمین: هر تکرار 3 ثانیه + استراحت‌ها
            workout_time = self.sets * self.repetitions * 3
            rest_time = (self.sets - 1) * (self.rest_seconds or 30)
            return workout_time + rest_time
        return None


class ExerciseImage(models.Model):
    """تصاویر اضافی برای هر ورزش"""
    exercise = models.ForeignKey(
        Exercise,
        on_delete=models.CASCADE,
        related_name='images',
        verbose_name='ورزش'
    )
    image = models.ImageField(upload_to='exercises/steps/', verbose_name='تصویر')
    caption = models.CharField(max_length=200, blank=True, verbose_name='عنوان تصویر')
    step_number = models.IntegerField(
        null=True,
        blank=True,
        verbose_name='شماره مرحله',
        help_text='برای تصاویر مراحل مختلف'
    )
    order = models.IntegerField(default=0, verbose_name='ترتیب نمایش')
    uploaded_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['order', 'step_number']
        verbose_name = 'تصویر ورزش'
        verbose_name_plural = 'تصاویر ورزش'
    
    def __str__(self):
        return f"{self.exercise.title} - تصویر {self.order + 1}"


class ExerciseProgram(models.Model):
    """برنامه‌های ورزشی ترکیبی"""
    
    PROGRAM_GOALS = [
        ('strength', 'تقویت عضلات'),
        ('flexibility', 'انعطاف‌پذیری'),
        ('balance', 'تعادل'),
        ('endurance', 'استقامت'),
        ('mixed', 'ترکیبی'),
    ]
    
    title = models.CharField(max_length=200, verbose_name='عنوان برنامه')
    description = models.TextField(verbose_name='توضیحات')
    goal = models.CharField(
        max_length=20,
        choices=PROGRAM_GOALS,
        default='mixed',
        verbose_name='هدف برنامه'
    )
    difficulty = models.CharField(
        max_length=20,
        choices=Exercise.DIFFICULTY_LEVELS,
        default='beginner',
        verbose_name='سطح دشواری'
    )
    duration_weeks = models.IntegerField(
        default=4,
        verbose_name='مدت برنامه (هفته)'
    )
    sessions_per_week = models.IntegerField(
        default=3,
        verbose_name='تعداد جلسات در هفته'
    )
    
    # ورزش‌های برنامه
    exercises = models.ManyToManyField(
        Exercise,
        through='ProgramExercise',
        related_name='programs',
        verbose_name='ورزش‌های برنامه'
    )
    
    # متادیتا
    is_featured = models.BooleanField(default=False, verbose_name='برنامه ویژه')
    is_active = models.BooleanField(default=True, verbose_name='فعال')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    created_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='created_programs'
    )
    
    class Meta:
        ordering = ['-is_featured', 'title']
        verbose_name = 'برنامه ورزشی'
        verbose_name_plural = 'برنامه‌های ورزشی'
    
    def __str__(self):
        return f"{self.title} ({self.duration_weeks} هفته)"
    
    @property
    def total_exercises(self):
        return self.exercises.count()
    
    @property
    def estimated_session_duration(self):
        """تخمین مدت زمان هر جلسه"""
        total_duration = sum(
            pe.exercise.estimated_duration or 0
            for pe in self.program_exercises.all()
            if pe.exercise.estimated_duration
        )
        return total_duration // 60  # به دقیقه


class ProgramExercise(models.Model):
    """رابطه بین برنامه و ورزش‌ها با جزئیات اضافی"""
    program = models.ForeignKey(
        ExerciseProgram,
        on_delete=models.CASCADE,
        related_name='program_exercises'
    )
    exercise = models.ForeignKey(
        Exercise,
        on_delete=models.CASCADE,
        related_name='exercise_programs'
    )
    day_of_week = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(7)],
        null=True,
        blank=True,
        verbose_name='روز هفته',
        help_text='1=شنبه، 7=جمعه'
    )
    week_number = models.IntegerField(
        null=True,
        blank=True,
        verbose_name='هفته',
        help_text='برای برنامه‌های چند هفته‌ای'
    )
    order = models.IntegerField(default=0, verbose_name='ترتیب در جلسه')
    
    # تنظیمات خاص این ورزش در این برنامه
    custom_sets = models.IntegerField(null=True, blank=True)
    custom_reps = models.IntegerField(null=True, blank=True)
    custom_duration = models.IntegerField(null=True, blank=True)
    notes = models.TextField(blank=True, verbose_name='یادداشت')
    
    class Meta:
        ordering = ['week_number', 'day_of_week', 'order']
        unique_together = [['program', 'exercise', 'week_number', 'day_of_week']]
        verbose_name = 'ورزش در برنامه'
    
    def __str__(self):
        return f"{self.program.title} - {self.exercise.title}"


class UserExerciseLog(models.Model):
    """ثبت تمرینات انجام شده توسط کاربران"""
    
    COMPLETION_STATUS = [
        ('completed', 'تکمیل شده'),
        ('partial', 'ناقص'),
        ('skipped', 'رد شده'),
    ]
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='exercise_logs'
    )
    exercise = models.ForeignKey(
        Exercise,
        on_delete=models.CASCADE,
        related_name='user_logs'
    )
    program = models.ForeignKey(
        ExerciseProgram,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='user_logs',
        verbose_name='برنامه مرتبط'
    )
    
    # جزئیات انجام
    performed_at = models.DateTimeField(default=timezone.now, verbose_name='تاریخ انجام')
    duration_seconds = models.IntegerField(null=True, blank=True, verbose_name='مدت زمان تمرین (ثانیه)')
    sets_completed = models.IntegerField(null=True, blank=True, verbose_name='ست‌های انجام شده')
    reps_completed = models.IntegerField(null=True, blank=True, verbose_name='تکرارهای انجام شده')
    intensity_score = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(10)],
        null=True,
        blank=True,
        verbose_name='شدت (۱ تا ۱۰)'
    )
    completion_status = models.CharField(
        max_length=20,
        choices=COMPLETION_STATUS,
        default='completed',
        verbose_name='وضعیت انجام'
    )
    notes = models.TextField(blank=True, verbose_name='یادداشت کاربر')

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-performed_at']
        verbose_name = 'گزارش ورزش کاربر'
        verbose_name_plural = 'گزارش‌های ورزش کاربران'

    def __str__(self):
        return f"{self.user.username} - {self.exercise.title} ({self.get_completion_status_display()})"

    @property
    def total_volume(self):
        """محاسبه حجم تمرین (sets * reps)"""
        if self.sets_completed and self.reps_completed:
            return self.sets_completed * self.reps_completed
        return None