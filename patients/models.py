# patients/models.py
from django.db import models
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin, BaseUserManager

class PatientManager(BaseUserManager):
    def create_user(self, phone_number, password=None, **extra_fields):
        if not phone_number:
            raise ValueError('شماره موبایل الزامی است')
        phone_number = self.normalize_email(phone_number)  # اگر ایمیل بود عادی‌سازی، ولی برای موبایل می‌توان حذف کرد
        user = self.model(phone_number=phone_number, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, phone_number, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        
        if extra_fields.get('is_staff') is not True:
            raise ValueError('سوپریوزر باید is_staff=True باشد.')
        if extra_fields.get('is_superuser') is not True:
            raise ValueError('سوپریوزر باید is_superuser=True باشد.')

        return self.create_user(phone_number, password, **extra_fields)


class Patient(AbstractBaseUser, PermissionsMixin):
    GENDER_CHOICES = [
        ('male', 'Male'),
        ('female', 'Female'),
        ('other', 'Other'),
    ]

    phone_number = models.CharField(max_length=15, unique=True)
    first_name = models.CharField(max_length=50, blank=True)
    last_name = models.CharField(max_length=50, blank=True)
    birth_date_text = models.CharField(max_length=20, blank=True)  
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES, blank=True)
    education_level = models.CharField(max_length=100, blank=True)
    employment_status = models.CharField(max_length=100, blank=True)
    diagnosis_date_text = models.CharField(max_length=20, blank=True)  
    ms_type = models.CharField(max_length=100, blank=True)
    monthly_seizure_frequency = models.PositiveIntegerField(default=0)
    daily_seizure_frequency = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)

    USERNAME_FIELD = 'phone_number'
    REQUIRED_FIELDS = []

    objects = PatientManager()

    def __str__(self):
        return self.phone_number
