# exercises/serializers.py

from rest_framework import serializers
from .models import (
    Exercise,
    ExerciseCategory,
    MuscleGroup,
    ExerciseImage,
    ExerciseProgram,
    ProgramExercise,
    UserExerciseLog
)


class ExerciseCategorySerializer(serializers.ModelSerializer):
    """Serializer برای دسته‌بندی ورزش‌ها"""
    type_display = serializers.CharField(source='get_type_code_display', read_only=True)
    
    class Meta:
        model = ExerciseCategory
        fields = [
            'id', 'name', 'type_code', 'type_display',
            'description', 'icon', 'color', 'order',
            'is_active', 'created_at', 'updated_at'
        ]


class MuscleGroupSerializer(serializers.ModelSerializer):
    """Serializer برای گروه‌های عضلانی"""
    
    class Meta:
        model = MuscleGroup
        fields = ['id', 'name', 'name_en', 'description']


class ExerciseImageSerializer(serializers.ModelSerializer):
    """Serializer برای تصاویر ورزش"""
    
    class Meta:
        model = ExerciseImage
        fields = [
            'id', 'image', 'caption', 
            'step_number', 'order', 'uploaded_at'
        ]


class ExerciseSerializer(serializers.ModelSerializer):
    """Serializer برای ورزش‌ها"""
    category = ExerciseCategorySerializer(read_only=True)
    category_id = serializers.PrimaryKeyRelatedField(
        queryset=ExerciseCategory.objects.all(),
        source='category',
        write_only=True
    )
    muscle_groups = MuscleGroupSerializer(many=True, read_only=True)
    muscle_group_ids = serializers.PrimaryKeyRelatedField(
        queryset=MuscleGroup.objects.all(),
        source='muscle_groups',
        write_only=True,
        many=True,
        required=False
    )
    images = ExerciseImageSerializer(many=True, read_only=True)
    difficulty_display = serializers.CharField(source='get_difficulty_display', read_only=True)
    estimated_duration_minutes = serializers.SerializerMethodField()
    
    class Meta:
        model = Exercise
        fields = [
            'id', 'title', 'category', 'category_id',
            'difficulty', 'difficulty_display',
            'description', 'benefits', 'instructions',
            'main_image', 'images', 'video_embed_code',
            'muscle_groups', 'muscle_group_ids',
            'duration_seconds', 'repetitions', 'sets', 'rest_seconds',
            'precautions', 'modifications', 'equipment',
            'calories_burned', 'estimated_duration', 'estimated_duration_minutes',
            'is_featured', 'is_active', 'order',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at', 'estimated_duration']
    
    def get_estimated_duration_minutes(self, obj):
        """تبدیل مدت زمان تخمینی به دقیقه"""
        duration = obj.estimated_duration
        if duration:
            return round(duration / 60, 1)
        return None


class ProgramExerciseSerializer(serializers.ModelSerializer):
    """Serializer برای ورزش‌های داخل برنامه"""
    exercise = ExerciseSerializer(read_only=True)
    exercise_id = serializers.PrimaryKeyRelatedField(
        queryset=Exercise.objects.all(),
        source='exercise',
        write_only=True
    )
    
    class Meta:
        model = ProgramExercise
        fields = [
            'id', 'exercise', 'exercise_id',
            'day_of_week', 'week_number', 'order',
            'custom_sets', 'custom_reps', 'custom_duration',
            'notes'
        ]


class ExerciseProgramSerializer(serializers.ModelSerializer):
    """Serializer برای برنامه‌های ورزشی"""
    program_exercises = ProgramExerciseSerializer(many=True, read_only=True)
    exercises = ExerciseSerializer(many=True, read_only=True)
    goal_display = serializers.CharField(source='get_goal_display', read_only=True)
    difficulty_display = serializers.CharField(source='get_difficulty_display', read_only=True)
    total_exercises = serializers.IntegerField(read_only=True)
    estimated_session_duration = serializers.IntegerField(read_only=True)
    
    class Meta:
        model = ExerciseProgram
        fields = [
            'id', 'title', 'description',
            'goal', 'goal_display',
            'difficulty', 'difficulty_display',
            'duration_weeks', 'sessions_per_week',
            'exercises', 'program_exercises',
            'total_exercises', 'estimated_session_duration',
            'is_featured', 'is_active',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at', 'total_exercises', 'estimated_session_duration']


class UserExerciseLogSerializer(serializers.ModelSerializer):
    """Serializer برای گزارش ورزش کاربران"""
    exercise = ExerciseSerializer(read_only=True)
    exercise_id = serializers.PrimaryKeyRelatedField(
        queryset=Exercise.objects.all(),
        source='exercise',
        write_only=True
    )
    program = ExerciseProgramSerializer(read_only=True)
    program_id = serializers.PrimaryKeyRelatedField(
        queryset=ExerciseProgram.objects.all(),
        source='program',
        write_only=True,
        required=False
    )
    completion_status_display = serializers.CharField(
        source='get_completion_status_display',
        read_only=True
    )
    total_volume = serializers.IntegerField(read_only=True)
    username = serializers.CharField(source='user.username', read_only=True)
    
    class Meta:
        model = UserExerciseLog
        fields = [
            'id', 'user', 'username',
            'exercise', 'exercise_id',
            'program', 'program_id',
            'performed_at', 'duration_seconds',
            'sets_completed', 'reps_completed',
            'intensity_score', 'completion_status',
            'completion_status_display', 'total_volume',
            'notes', 'created_at'
        ]
        read_only_fields = ['user', 'created_at', 'total_volume']
    
    def create(self, validated_data):
        # اضافه کردن کاربر فعلی به داده‌ها
        request = self.context.get('request')
        if request and hasattr(request, 'user'):
            validated_data['user'] = request.user
        return super().create(validated_data)


class ExerciseListSerializer(serializers.ModelSerializer):
    """Serializer سبک برای لیست ورزش‌ها"""
    category_name = serializers.CharField(source='category.name', read_only=True)
    difficulty_display = serializers.CharField(source='get_difficulty_display', read_only=True)
    muscle_groups_names = serializers.SerializerMethodField()
    category = serializers.PrimaryKeyRelatedField(read_only=True)
    main_image = serializers.SerializerMethodField()

    class Meta:
        model = Exercise
        fields = [
            'id', 'title', 'category_name', 'category',
            'difficulty', 'difficulty_display',
            'description',  
            'benefits',
            'video_embed_code',      
            'main_image', 'muscle_groups_names',
            'is_featured', 'estimated_duration'
        ]
    
    def get_muscle_groups_names(self, obj):
        return [mg.name for mg in obj.muscle_groups.all()]
    
    
    def get_main_image(self, obj):
        if obj.main_image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.main_image.url)
            return obj.main_image.url
        return None


class ProgramListSerializer(serializers.ModelSerializer):
    """Serializer سبک برای لیست برنامه‌ها"""
    goal_display = serializers.CharField(source='get_goal_display', read_only=True)
    difficulty_display = serializers.CharField(source='get_difficulty_display', read_only=True)
    
    class Meta:
        model = ExerciseProgram
        fields = [
            'id', 'title', 'goal', 'goal_display',
            'difficulty', 'difficulty_display',
            'duration_weeks', 'sessions_per_week',
            'total_exercises', 'is_featured'
        ]
