# core/settings_production.py

from .settings import *
import os

# =============================================
# PRODUCTION SETTINGS FOR ms-mate.ir
# =============================================

DEBUG = False

ALLOWED_HOSTS = [
    'ms-mate.ir',
    'www.ms-mate.ir',
]

# =============================================
# SECRET KEY - از Environment Variable بخون
# =============================================
SECRET_KEY = os.environ.get('DJANGO_SECRET_KEY', 'ah&aw$(x_h)zgvul(g^x7c$r*s5@f-4_&!f@#=)x(bd6n&yg49')

# =============================================
# DATABASE - MySQL
# =============================================
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.mysql',
        'NAME': os.environ.get('DB_NAME', 'نام_دیتابیست'),
        'USER': os.environ.get('DB_USER', 'یوزر_دیتابیست'),
        'PASSWORD': os.environ.get('DB_PASSWORD', 'پسورد_دیتابیست'),
        'HOST': 'localhost',
        'PORT': '3306',
        'OPTIONS': {
            'charset': 'utf8mb4',
            'init_command': "SET sql_mode='STRICT_TRANS_TABLES'",
        },
    }
}

# =============================================
# CORS & CSRF
# =============================================
CORS_ALLOW_ALL_ORIGINS = False
CORS_ALLOWED_ORIGINS = [
    "https://ms-mate.ir",
    "https://www.ms-mate.ir",
]

CSRF_TRUSTED_ORIGINS = [
    "https://ms-mate.ir",
    "https://www.ms-mate.ir",
]

# =============================================
# STATIC & MEDIA
# =============================================
STATIC_URL = '/static/'
STATIC_ROOT = BASE_DIR / 'staticfiles'

MEDIA_URL = '/media/'
MEDIA_ROOT = BASE_DIR / 'media'

# =============================================
# SECURITY (فعاله چون DEBUG=False)
# =============================================
SECURE_BROWSER_XSS_FILTER = True
SECURE_CONTENT_TYPE_NOSNIFF = True
X_FRAME_OPTIONS = 'DENY'
SECURE_HSTS_SECONDS = 31536000
SECURE_HSTS_INCLUDE_SUBDOMAINS = True
SECURE_HSTS_PRELOAD = True
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
SECURE_SSL_REDIRECT = True

# =============================================
# LOGGING - مسیر مناسب برای سرور
# =============================================
LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'formatters': {
        'verbose': {
            'format': '{levelname} {asctime} {module} {message}',
            'style': '{',
        },
    },
    'handlers': {
        'file': {
            'level': 'WARNING',
            'class': 'logging.FileHandler',
            'filename': BASE_DIR / 'logs' / 'django.log',
            'formatter': 'verbose',
        },
        'console': {
            'class': 'logging.StreamHandler',
        },
    },
    'root': {
        'handlers': ['console', 'file'],
        'level': 'INFO',
    },
}
