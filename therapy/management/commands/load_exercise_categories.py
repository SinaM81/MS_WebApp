from django.core.management.base import BaseCommand
from exercises.models import ExerciseCategory

class Command(BaseCommand):
    help = "بارگذاری دسته بندی های اصلی ورزش"

    def handle(self, *args, **options):
        categories = [
            ('resistance', 'ورزش‌های مقاومتی'),
            ('aquatic', 'ورزش‌های آبی'),
            ('stretching', 'ورزش‌های کششی'),
        ]
        for type_code, name in categories:
            ExerciseCategory.objects.get_or_create(type_code=type_code, defaults={'name': name})
        self.stdout.write(self.style.SUCCESS('✅ دسته‌بندی‌های ورزش با موفقیت ایجاد شدند'))