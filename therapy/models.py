from django.db import models
from django.contrib.auth import get_user_model
from django.core.validators import MinValueValidator, MaxValueValidator
from django.utils import timezone

User = get_user_model()

# ========================================
# 1. مدل پرسشنامه (برای انواع مختلف پرسشنامه)
# ========================================
class Questionnaire(models.Model):
    """
    مدل اصلی پرسشنامه - برای مدیریت انواع مختلف پرسشنامه‌ها
    مثل MFIS, EDSS, و غیره در آینده
    """
    QUESTIONNAIRE_TYPES = [
        ('MFIS', 'Modified Fatigue Impact Scale'),
        ('EDSS', 'Expanded Disability Status Scale'),
        ('PHQ9', 'Patient Health Questionnaire-9'),
        # می‌تونید انواع دیگر اضافه کنید
    ]
    
    name = models.CharField(
        max_length=100, 
        unique=True,
        verbose_name='نام پرسشنامه'
    )
    type_code = models.CharField(
        max_length=20, 
        choices=QUESTIONNAIRE_TYPES,
        unique=True,
        verbose_name='کد پرسشنامه'
    )
    description = models.TextField(
        verbose_name='توضیحات',
        help_text='توضیحات کامل درباره پرسشنامه و هدف آن'
    )
    instructions = models.TextField(
        verbose_name='دستورالعمل',
        help_text='دستورالعمل تکمیل پرسشنامه برای بیمار'
    )
    total_questions = models.IntegerField(
        verbose_name='تعداد سؤالات'
    )
    estimated_time = models.IntegerField(
        verbose_name='زمان تخمینی (دقیقه)',
        default=10
    )
    is_active = models.BooleanField(
        default=True,
        verbose_name='فعال'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = 'پرسشنامه'
        verbose_name_plural = 'پرسشنامه‌ها'
        ordering = ['name']
    
    def __str__(self):
        return f"{self.name} ({self.type_code})"


# ========================================
# 2. مدل دسته‌بندی سؤالات (برای MFIS: شناختی، جسمی، روانی)
# ========================================
class QuestionCategory(models.Model):
    """
    دسته‌بندی سؤالات - مثلاً در MFIS سه دسته داریم:
    شناختی (Cognitive), جسمی (Physical), روانی-اجتماعی (Psychosocial)
    """
    questionnaire = models.ForeignKey(
        Questionnaire,
        on_delete=models.CASCADE,
        related_name='categories',
        verbose_name='پرسشنامه مرتبط'
    )
    name = models.CharField(
        max_length=100,
        verbose_name='نام دسته'
    )
    code = models.CharField(
        max_length=20,
        verbose_name='کد دسته',
        help_text='مثلا: cognitive, physical, psychosocial'
    )
    description = models.TextField(
        blank=True,
        verbose_name='توضیحات دسته'
    )
    order = models.IntegerField(
        default=0,
        verbose_name='ترتیب نمایش'
    )
    
    class Meta:
        verbose_name = 'دسته سؤال'
        verbose_name_plural = 'دسته‌های سؤالات'
        ordering = ['questionnaire', 'order']
        unique_together = ['questionnaire', 'code']
    
    def __str__(self):
        return f"{self.questionnaire.type_code} - {self.name}"


# ========================================
# 3. مدل سؤالات
# ========================================
class Question(models.Model):
    """
    سؤالات هر پرسشنامه
    برای MFIS: 21 سؤال با مقیاس 0-4
    """
    questionnaire = models.ForeignKey(
        Questionnaire,
        on_delete=models.CASCADE,
        related_name='questions',
        verbose_name='پرسشنامه'
    )
    category = models.ForeignKey(
        QuestionCategory,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='questions',
        verbose_name='دسته سؤال'
    )
    question_number = models.IntegerField(
        verbose_name='شماره سؤال'
    )
    text = models.TextField(
        verbose_name='متن سؤال'
    )
    min_score = models.IntegerField(
        default=0,
        verbose_name='حداقل نمره'
    )
    max_score = models.IntegerField(
        default=4,
        verbose_name='حداکثر نمره'
    )
    is_reverse_scored = models.BooleanField(
        default=False,
        verbose_name='نمره‌دهی معکوس',
        help_text='آیا این سؤال نمره‌دهی معکوس دارد؟'
    )
    
    class Meta:
        verbose_name = 'سؤال'
        verbose_name_plural = 'سؤالات'
        ordering = ['questionnaire', 'question_number']
        unique_together = ['questionnaire', 'question_number']
    
    def __str__(self):
        return f"{self.questionnaire.type_code} - سؤال {self.question_number}"


# ========================================
# 4. مدل پاسخ‌نامه (Response Session)
# ========================================
class QuestionnaireResponse(models.Model):
    """
    هر بار که کاربر پرسشنامه‌ای رو پر می‌کنه، یک Response ایجاد می‌شه
    این مثل یک Session برای پاسخ‌دهی است
    """
    STATUS_CHOICES = [
        ('in_progress', 'در حال تکمیل'),
        ('completed', 'تکمیل شده'),
        ('expired', 'منقضی شده'),
    ]
    
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='questionnaire_responses',
        verbose_name='کاربر'
    )
    questionnaire = models.ForeignKey(
        Questionnaire,
        on_delete=models.CASCADE,
        related_name='responses',
        verbose_name='پرسشنامه'
    )
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='in_progress',
        verbose_name='وضعیت'
    )
    started_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name='زمان شروع'
    )
    completed_at = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name='زمان تکمیل'
    )
    
    # نمرات محاسبه شده
    total_score = models.IntegerField(
        null=True,
        blank=True,
        verbose_name='نمره کل'
    )
    
    # ذخیره نمرات هر دسته به صورت JSON
    # مثال: {"cognitive": 25, "physical": 18, "psychosocial": 6}
    category_scores = models.JSONField(
        default=dict,
        blank=True,
        verbose_name='نمرات دسته‌ها'
    )
    
    class Meta:
        verbose_name = 'پاسخ‌نامه'
        verbose_name_plural = 'پاسخ‌نامه‌ها'
        ordering = ['-started_at']
    
    def __str__(self):
        return f"{self.user} - {self.questionnaire.type_code} - {self.started_at.date()}"
    
    def calculate_scores(self):
        """
        محاسبه نمره کل و نمرات هر دسته
        """
        answers = self.answers.all()
        
        # محاسبه نمره کل
        total = sum(answer.score for answer in answers)
        self.total_score = total
        
        # محاسبه نمره هر دسته
        category_scores = {}
        categories = self.questionnaire.categories.all()
        
        for category in categories:
            category_answers = answers.filter(question__category=category)
            category_score = sum(answer.score for answer in category_answers)
            category_scores[category.code] = category_score
        
        self.category_scores = category_scores
        
        # علامت‌گذاری به عنوان تکمیل شده
        if answers.count() == self.questionnaire.total_questions:
            self.status = 'completed'
            self.completed_at = timezone.now()
        
        self.save()
        return total, category_scores
    
    def get_interpretation(self):
        """
        تفسیر نمره بر اساس راهنمای MFIS
        """
        if not self.total_score:
            return None
        
        score = self.total_score
        
        if self.questionnaire.type_code == 'MFIS':
            if score <= 20:
                return {
                    'level': 'low',
                    'label': 'خستگی خفیف',
                    'description': 'میزان خستگی شما در حد طبیعی است',
                    'color': '#4CAF50'
                }
            elif score <= 40:
                return {
                    'level': 'moderate', 
                    'label': 'خستگی متوسط',
                    'description': 'خستگی در حد متوسط - نیاز به مدیریت بهتر',
                    'color': '#FF9800'
                }
            elif score <= 60:
                return {
                    'level': 'high',
                    'label': 'خستگی شدید',
                    'description': 'خستگی شدید - توصیه به مشورت با پزشک',
                    'color': '#f44336'
                }
            else:
                return {
                    'level': 'very_high',
                    'label': 'خستگی بسیار شدید',
                    'description': 'خستگی بسیار شدید - نیاز فوری به مداخله پزشکی',
                    'color': '#b71c1c'
                }
        
        return None


# ========================================
# 5. مدل پاسخ به هر سؤال
# ========================================
class Answer(models.Model):
    """
    پاسخ کاربر به هر سؤال
    """
    response = models.ForeignKey(
        QuestionnaireResponse,
        on_delete=models.CASCADE,
        related_name='answers',
        verbose_name='پاسخ‌نامه'
    )
    question = models.ForeignKey(
        Question,
        on_delete=models.CASCADE,
        related_name='answers',
        verbose_name='سؤال'
    )
    score = models.IntegerField(
        validators=[MinValueValidator(0), MaxValueValidator(4)],
        verbose_name='نمره'
    )
    answered_at = models.DateTimeField(
        auto_now=True,
        verbose_name='زمان پاسخ'
    )
    
    class Meta:
        verbose_name = 'پاسخ'
        verbose_name_plural = 'پاسخ‌ها'
        unique_together = ['response', 'question']
        ordering = ['question__question_number']
    
    def __str__(self):
        return f"پاسخ به سؤال {self.question.question_number}: {self.score}"
