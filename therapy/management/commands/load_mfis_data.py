# therapy/management/commands/load_mfis_data.py
from django.core.management.base import BaseCommand
from therapy.models import Questionnaire, QuestionCategory, Question


class Command(BaseCommand):
    help = 'Load MFIS questionnaire data into database'

    def handle(self, *args, **kwargs):
        # ========================================
        # 1. ایجاد پرسشنامه MFIS
        # ========================================
        questionnaire, created = Questionnaire.objects.get_or_create(
            type_code='MFIS',
            defaults={
                'name': 'مقیاس اثر خستگی اصلاح شده',
                'description': '''مقیاس اثر خستگی اصلاح شده (Modified Fatigue Impact Scale - MFIS) 
                یک ابزار معتبر برای سنجش میزان تأثیر خستگی بر عملکرد روزانه بیماران MS است.
                این پرسشنامه 21 سؤال دارد که در سه حوزه شناختی، جسمی و روانی-اجتماعی طبقه‌بندی شده‌اند.''',
                'instructions': '''لطفاً به هر سؤال بر اساس میزان تأثیر خستگی در 4 هفته گذشته پاسخ دهید:
                0 = هرگز
                1 = به ندرت
                2 = گاهی اوقات
                3 = اغلب اوقات
                4 = تقریباً همیشه''',
                'total_questions': 21,
                'estimated_time': 5,
                'is_active': True
            }
        )
        
        if created:
            self.stdout.write(self.style.SUCCESS('✅ پرسشنامه MFIS ایجاد شد'))
        else:
            self.stdout.write(self.style.WARNING('⚠️ پرسشنامه MFIS قبلاً وجود داشت'))

        # ========================================
        # 2. ایجاد دسته‌بندی‌ها
        # ========================================
        categories_data = [
            {
                'name': 'شناختی',
                'code': 'cognitive',
                'description': 'سؤالات مربوط به تأثیر خستگی بر عملکردهای شناختی',
                'order': 1
            },
            {
                'name': 'جسمی',
                'code': 'physical',
                'description': 'سؤالات مربوط به تأثیر خستگی بر عملکردهای جسمی',
                'order': 2
            },
            {
                'name': 'روانی-اجتماعی',
                'code': 'psychosocial',
                'description': 'سؤالات مربوط به تأثیر خستگی بر عملکردهای روانی و اجتماعی',
                'order': 3
            }
        ]

        categories = {}
        for cat_data in categories_data:
            category, created = QuestionCategory.objects.get_or_create(
                questionnaire=questionnaire,
                code=cat_data['code'],
                defaults={
                    'name': cat_data['name'],
                    'description': cat_data['description'],
                    'order': cat_data['order']
                }
            )
            categories[cat_data['code']] = category
            if created:
                self.stdout.write(f"  ✅ دسته '{cat_data['name']}' ایجاد شد")

        # ========================================
        # 3. ایجاد سؤالات MFIS
        # ========================================
        questions_data = [
            # سؤالات شناختی (Cognitive)
            (1, 'cognitive', 'من در تمرکز کردن مشکل دارم'),
            (2, 'cognitive', 'من در توجه کردن به چیزهایی که انجام می‌دهم مشکل دارم'),
            (3, 'cognitive', 'من در فکر کردن به چیزها مشکل دارم'),
            (4, 'cognitive', 'من در به یاد آوردن چیزها مشکل دارم'),
            (5, 'cognitive', 'من در تصمیم‌گیری مشکل دارم'),
            (6, 'cognitive', 'من در انجام کارهایی که نیاز به تفکر دارند، کند هستم'),
            (7, 'cognitive', 'من در سازماندهی افکارم هنگام انجام کارها در خانه یا محل کار مشکل دارم'),
            (8, 'cognitive', 'من در تکمیل کارهایی که نیاز به تفکر دارند مشکل دارم'),
            (9, 'cognitive', 'من در دنبال کردن مکالمات مشکل دارم'),
            (10, 'cognitive', 'من نمی‌توانم به وضوح فکر کنم'),
            
            # سؤالات جسمی (Physical)
            (11, 'physical', 'من احساس ناتوانی و ضعف می‌کنم'),
            (12, 'physical', 'من در انجام فعالیت‌های جسمی مشکل دارم'),
            (13, 'physical', 'من احساس می‌کنم که حرکاتم کند شده است'),
            (14, 'physical', 'من احساس کسالت می‌کنم'),
            (15, 'physical', 'من برای انجام کارهای جسمی انگیزه ندارم'),
            (16, 'physical', 'من در حفظ فعالیت جسمی برای مدت طولانی مشکل دارم'),
            (17, 'physical', 'من در حفظ تلاش جسمی مشکل دارم'),
            (18, 'physical', 'من احساس می‌کنم نمی‌توانم کارهای جسمی را انجام دهم'),
            (19, 'physical', 'تعادلم ضعیف است'),
            
            # سؤالات روانی-اجتماعی (Psychosocial)  
            (20, 'psychosocial', 'من احساس می‌کنم برای انجام کارهایی که نیاز به تلاش دارند، انگیزه کمتری دارم'),
            (21, 'psychosocial', 'من قادر به انجام مسئولیت‌هایم در خارج از خانه نیستم')
        ]

        created_count = 0
        for number, category_code, text in questions_data:
            question, created = Question.objects.get_or_create(
                questionnaire=questionnaire,
                question_number=number,
                defaults={
                    'category': categories[category_code],
                    'text': text,
                    'min_score': 0,
                    'max_score': 4,
                    'is_reverse_scored': False
                }
            )
            if created:
                created_count += 1

        self.stdout.write(self.style.SUCCESS(
            f'✅ {created_count} سؤال جدید اضافه شد (مجموع: {len(questions_data)} سؤال)'
        ))
        
        self.stdout.write(self.style.SUCCESS('\n🎉 داده‌های MFIS با موفقیت بارگذاری شد!'))
