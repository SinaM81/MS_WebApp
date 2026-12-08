# MS Mate — دستیار خودمراقبتی بیماران ام‌اس (MS)

**MS Mate** یک وب‌اپلیکیشن پیشرونده (PWA) برای آموزش و خودمراقبتی بیماران مبتلا به ام‌اس (Multiple Sclerosis) با تمرکز بر **کاهش و مدیریت خستگی**، **پیگیری مصرف داروها**، **ثبت گزارش‌های روزانه (مبتنی بر CBT)**، **ارزیابی بالینی با پرسشنامه‌های استاندارد (مانند MFIS)** و **تمرینات ورزشی تخصصی** است.

---

## فهرست مطالب

- [ویژگی‌ها و ماژول‌ها](#ویژگی‌ها-و-ماژول‌ها)
- [فناوری‌های استفاده‌شده](#فناوری‌های-استفاده‌شده)
- [ساختار پروژه](#ساختار-پروژه)
- [نصب و راه‌اندازی محلی (Development)](#نصب-و-راه‌اندازی-محلی-development)
- [متغیرهای محیطی (Environment Variables)](#متغیرهای-محیطی-environment-variables)
- [مسیرهای اصلی API](#مسیرهای-اصلی-api)
- [استقرار (Production)](#استقرار-production)

---

## ویژگی‌ها و ماژول‌ها

### ۱. مدیریت کاربران و پروفایل پزشکی (`patients`)
- ثبت‌نام و ورود با **شماره موبایل (`phone_number`)** به عنوان شناسه اصلی کاربر و احراز هویت مبتنی بر **JWT** (Access & Refresh Token).
- تکمیل و ویرایش پروفایل شامل اطلاعات فردی (نام، نام خانوادگی، تاریخ تولد، جنسیت، تحصیلات، وضعیت اشتغال) و اطلاعات بالینی (تاریخ تشخیص، نوع MS، فراوانی حملات روزانه و ماهانه).

### ۲. مدیریت داروها و یادآورهای پوش (`medications`)
- ثبت و مدیریت داروهای مصرفی با دوز، واحد (`mg`, `ml`, `pill`, `capsule`, `tablet`, `drop`)، بازه ساعتی مصرف و ساعات مشخص روز.
- محاسبه خودکار زمان دوز بعدی (`get_next_dose_time`) و بررسی وضعیت مصرف روزانه (`was_taken_today`).
- داشبورد دارویی و ثبت لاگ مصرف یا فراموشی دوز (`MedicationLog`).
- پشتیبانی از **Web Push Notifications** با کلیدهای VAPID (`PushSubscription` و `NotificationLog`) برای ارسال یادآور دارو و مشاهده تاریخچه اعلان‌ها.

### ۳. ثبت گزارش روزانه و CBT (`daily_logs`)
- ثبت خلق‌وخو (`very_good` تا `very_bad`)، سطح فعالیت (`1–10`)، سطح خستگی (`1–10`) و ثبت وقوع و مدت حمله/تشنج.
- فیلدهای تخصصی **درمان شناختی‌رفتاری (CBT)** شامل: کیفیت خواب (`1–10`)، افکار شناختی هنگام خستگی، تمرین‌های عملی انجام‌شده و یادداشت‌های برنامه‌ریزی.
- مشاهده تاریخچه گزارش‌های روزانه در رابط کاربری.

### ۴. پرسشنامه‌های بالینی و ارزیابی خستگی (`therapy`)
- پشتیبانی از پرسشنامه‌های استاندارد بالینی (`MFIS`, `EDSS`, `PHQ9`).
- دسته‌بندی سؤالات (مثلاً در MFIS: شناختی، جسمی، روانی-اجتماعی).
- ذخیره جلسات پاسخ‌دهی (`in_progress`, `completed`, `expired`)، محاسبه خودکار نمره کل و نمره هر دسته، و ارائه تفسیر بالینی سطح خستگی (خفیف، متوسط، شدید، بسیار شدید).
- مشاهده تاریخچه نتایج و جزئیات پاسخ‌نامه‌ها.

### ۵. برنامه و تمرینات ورزشی تخصصی MS (`exercises`)
- دسته‌بندی تمرینات در سه گروه **مقاومتی (`resistance`)**، **آبی (`aquatic`)** و **کششی (`stretching`)** همراه با گروه‌های عضلانی هدف.
- جزئیات کامل هر تمرین: سطح دشواری (مبتدی، متوسط، پیشرفته)، فواید برای MS، دستورالعمل‌های مرحله‌به‌مرحله، تصاویر مراحل، کد embed ویدیو، نکات ایمنی/احتیاط‌ها و تغییرات پیشنهادی.
- برنامه‌های ورزشی چند هفته‌ای (`ExerciseProgram`) و ثبت لاگ تمرینات انجام‌شده توسط کاربر (`UserExerciseLog`).

### ۶. مقالات آموزشی (`blog`)
- دسته‌بندی مطالب آموزشی و مقالات با ویرایشگر متن غنی (`django-ckeditor`)، تصویر کاور و وضعیت انتشار (پیش‌نویس / منتشرشده).

### ۷. ثبت بازخورد (`feedback`)
- ارسال نظرات، پیشنهادات و امتیازدهی (`1–5`) کاربران در دسته‌های محتوا، سیستم، دارو و سایر.

### ۸. تجربه کاربری فارسی و PWA (`frontend`)
- رابط کاربری کاملاً راست‌به‌چپ (**RTL**) با فونت‌های فارسی (`IRANSansX` و `Pinar`) و **تقویم شمسی (جلالی)** در انتخاب‌گرهای تاریخ.
- قابلیت نصب به عنوان **PWA** روی موبایل و دسکتاپ به همراه `service-worker.js` و بنر نصب (`InstallPWA`).

---

## فناوری‌های استفاده‌شده

### Backend
- **Python** & **Django 5.2.5**
- **Django REST Framework 3.16.1**
- **djangorestframework-simplejwt 5.5.1** (Access Token: ۲۰ دقیقه، Refresh Token: ۷ روز)
- **django-cors-headers 4.7.0**
- **django-ckeditor 6.7.3**
- **py-vapid 1.9.2** (Web Push)
- **Pillow 11.3.0**
- **PyMySQL 1.1.2** (برای دیتابیس MySQL در پروداکشن؛ SQLite در محیط توسعه)

### Frontend
- **React 18.3.1** (`react-scripts 5.0.1`)
- **Material UI (MUI) 7.3.2** و `@mui/x-date-pickers 8.15.0`
- **React Router DOM 7.8.2**
- **Axios 1.11.0**
- **Framer Motion 12.23.24**
- **date-fns-jalali** / `@date-io/date-fns-jalali` / `react-multi-date-picker` (پشتیبانی از تقویم جلالی)
- **stylis-plugin-rtl** (پشتیبانی RTL در MUI)

---

## ساختار پروژه

```text
MS_WebApp-main/
├── core/                   # تنظیمات اصلی جنگو (settings, settings_production, urls, wsgi)
├── patients/               # مدل کاربر سفارشی (Patient)، ثبت‌نام، ورود و پروفایل
├── medications/            # مدیریت داروها، یادآورها، لاگ مصرف و Web Push Notifications
├── daily_logs/             # ثبت گزارش‌های روزانه و فیلدهای CBT
├── therapy/                # پرسشنامه‌های بالینی (MFIS و ...)، امتیازدهی و تاریخچه
├── exercises/              # تمرینات ورزشی، دسته‌بندی‌ها، برنامه‌ها و لاگ کاربر
├── blog/                   # دسته‌بندی و مقالات آموزشی (CKEditor)
├── feedback/               # بازخورد و امتیازدهی کاربران
├── frontend/               # اپلیکیشن React + MUI + PWA (RTL & Jalali)
│   ├── public/             # manifest.json، service-worker.js، آیکون‌ها
│   └── src/
│       ├── Contexts/       # AuthContext
│       ├── Css/            # تم، Layout، فونت‌ها و کامپوننت‌های UI
│       ├── Services/       # سرویس‌های ارتباط با API (axios)
│       └── pages/          # صفحات اپلیکیشن
├── manage.py
├── passenger_wsgi.py       # نقطه ورود WSGI برای استقرار با Phusion Passenger
└── requirements.txt        # وابستگی‌های پایتون
```

---

## نصب و راه‌اندازی محلی (Development)

### ۱. راه‌اندازی Backend (Django)

```bash
# کلون یا ورود به پوشه پروژه
cd MS_WebApp-main

# ساخت و فعال‌سازی محیط مجازی پایتون
python -m venv venv
# در ویندوز (PowerShell):
.\venv\Scripts\Activate.ps1
# در لینوکس/مک:
# source venv/bin/activate

# نصب وابستگی‌ها
pip install -r requirements.txt

# اعمال مایگریشن‌ها روی دیتابیس
python manage.py migrate

# ساخت کاربر ادمین (شماره موبایل به جای نام کاربری استفاده می‌شود)
python manage.py createsuperuser

# اجرای سرور توسعه
python manage.py runserver
```

سرور بک‌اند به صورت پیش‌فرض روی `http://127.0.0.1:8000` در دسترس خواهد بود.

### ۲. راه‌اندازی Frontend (React)

```bash
cd frontend

# نصب پکیج‌ها
npm install

# اجرای سرور توسعه
npm start
```

> **نکته:** در فایل `core/settings.py`، مقدار پیش‌فرض `CORS_ALLOWED_ORIGINS` شامل `http://localhost:5173` است و در حالت `DEBUG = True` مقدار `CORS_ALLOW_ALL_ORIGINS` فعال می‌باشد. آدرس API فرانت‌اند را در `frontend/.env` متناسب با سرور بک‌اند تنظیم کنید.

---

## متغیرهای محیطی (Environment Variables)

برای اجرای امن در محیط پروداکشن، متغیرهای زیر را در محیط سرور تنظیم کنید:

| متغیر | توضیح |
| :--- | :--- |
| `DJANGO_SECRET_KEY` | کلید امنیتی جنگو |
| `DEBUG` | مقدار `False` در محیط پروداکشن |
| `ALLOWED_HOSTS` | لیست دامنه‌های مجاز (جداشده با کاما) |
| `CORS_ALLOWED_ORIGINS` | دامنه‌های مجاز فرانت‌اند (جداشده با کاما) |
| `VAPID_PUBLIC_KEY` | کلید عمومی VAPID برای Web Push |
| `VAPID_PRIVATE_KEY` | کلید خصوصی VAPID برای Web Push |
| `VAPID_ADMIN_EMAIL` | ایمیل ادمین برای VAPID |
| `DJANGO_LOG_LEVEL` | سطح لاگ جنگو (پیش‌فرض `INFO`) |

---

## مسیرهای اصلی API

| مسیر | توضیح |
| :--- | :--- |
| `/admin/` | پنل مدیریت جنگو |
| `/api/register/` | ثبت‌نام بیمار جدید |
| `/api/login/` | ورود با شماره موبایل و دریافت توکن JWT |
| `/api/token/refresh/` | تمدید Access Token |
| `/api/me/` | اطلاعات کاربر جاری |
| `/api/update-profile/` | ویرایش پروفایل بیمار |
| `/api/medications/` | CRUD داروها |
| `/api/medications/dashboard/` | داشبورد وضعیت داروها |
| `/api/medication_reminders/` | مدیریت یادآورهای دارو |
| `/api/notifications/subscribe/` | ثبت اشتراک Web Push |
| `/api/notifications/unsubscribe/` | لغو اشتراک Web Push |
| `/api/notifications/history/` | تاریخچه نوتیفیکیشن‌ها |
| `/api/notifications/clicked/<id>/` | ثبت کلیک روی نوتیفیکیشن |
| `/api/notifications/test/` | ارسال نوتیفیکیشن آزمایشی |
| `/api/daily_logs/` | ثبت و مشاهده گزارش‌های روزانه |
| `/api/therapy/` | پرسشنامه‌ها، دسته‌ها، سؤالات و پاسخ‌نامه‌ها |
| `/api/exercises/` | دسته‌بندی‌ها، عضلات، تمرین‌ها، برنامه‌ها و لاگ ورزش |
| `/api/categories/` و `/api/blogs/` | دسته‌بندی‌ها و مقالات وبلاگ |
| `/api/feedback/` | ثبت و دریافت بازخوردها |

---

## استقرار (Production)

فایل `passenger_wsgi.py` برای استقرار پروژه روی سرویس‌های میزبانی مبتنی بر **Phusion Passenger** آماده شده است و به طور پیش‌فرض ماژول تنظیمات `core.settings_production` را بارگذاری می‌کند. پیش از استقرار:

1. در پوشه `frontend` بیلد نهایی را تولید کنید:
   ```bash
   npm run build
   ```
2. فایل‌های استاتیک جنگو را جمع‌آوری کنید:
   ```bash
   python manage.py collectstatic
   ```
3. از تنظیم صحیح `DEBUG=False`، کلیدهای `VAPID`، `DJANGO_SECRET_KEY` و `ALLOWED_HOSTS` اطمینان حاصل کنید.
