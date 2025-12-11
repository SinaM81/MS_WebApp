# exercises/management/commands/populate_exercise_programs.py

from django.core.management.base import BaseCommand
from exercises.models import Exercise, ExerciseProgram, ProgramExercise

class Command(BaseCommand):
    help = "افزودن سه برنامه ورزشی نمونه به پایگاه‌داده."

    def handle(self, *args, **options):
        programs_data = [
            {"title": "برنامه تناسب‌اندام اولیه", "goal": "general_fitness", "difficulty": "beginner", "duration_weeks": 4, "sessions_per_week": 3},
            {"title": "برنامه قدرت پیشرفته", "goal": "strength", "difficulty": "intermediate", "duration_weeks": 6, "sessions_per_week": 4},
            {"title": "برنامه چربی‌سوزی سریع", "goal": "weight_loss", "difficulty": "advanced", "duration_weeks": 8, "sessions_per_week": 5},
        ]

        for pdata in programs_data:
            program, created = ExerciseProgram.objects.get_or_create(title=pdata["title"], defaults=pdata)
            if created:
                self.stdout.write(self.style.SUCCESS(f"✅ {program.title} ایجاد شد."))
            else:
                self.stdout.write(f"⚙️ {program.title} قبلاً وجود دارد.")
            
            # افزودن ورزش‌های نمونه
            exercises = Exercise.objects.order_by('?')[:5]
            for idx, exercise in enumerate(exercises, 1):
                ProgramExercise.objects.get_or_create(
                    program=program,
                    exercise=exercise,
                    week_number=1,
                    day_of_week=idx,
                    order=idx
                )
        self.stdout.write(self.style.SUCCESS("همه برنامه‌ها و ورزش‌های تستی اضافه شدند!"))
