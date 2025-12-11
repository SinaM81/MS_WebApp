# therapy/serializers.py

from rest_framework import serializers
from django.db.models import Avg, Count
from .models import (
    Questionnaire, QuestionCategory, Question,
    QuestionnaireResponse, Answer
)


class QuestionCategorySerializer(serializers.ModelSerializer):
    """Serializer for question categories"""
    question_count = serializers.SerializerMethodField()
    
    class Meta:
        model = QuestionCategory
        fields = ['id', 'name', 'description', 'order', 'question_count']
        read_only_fields = ['id']
    
    def get_question_count(self, obj):
        return obj.questions.count()


class QuestionSerializer(serializers.ModelSerializer):
    """Serializer for individual questions"""
    category_name = serializers.CharField(source='category.name', read_only=True)
    
    class Meta:
        model = Question
        fields = [
            'id', 'questionnaire', 'category', 'category_name',
            'text', 'question_number', 'min_score', 'max_score',
            'is_reverse_scored'
        ]
        read_only_fields = ['id']


class QuestionnaireSerializer(serializers.ModelSerializer):
    """Basic serializer for questionnaire list views"""
    total_questions = serializers.SerializerMethodField()
    response_count = serializers.SerializerMethodField()
    last_response_date = serializers.SerializerMethodField()
    
    class Meta:
        model = Questionnaire
        fields = [
            'id', 'name', 'description',  # حذف 'version'
            'total_questions', 'response_count', 
            'last_response_date', 'is_active', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']
    
    def get_total_questions(self, obj):
        return obj.questions.count()
    
    def get_response_count(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return QuestionnaireResponse.objects.filter(
                user=request.user,
                questionnaire=obj,
                status='completed'  # تغییر از is_completed=True
            ).count()
        return 0
    
    def get_last_response_date(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            last_response = QuestionnaireResponse.objects.filter(
                user=request.user,
                questionnaire=obj,
                status='completed'  # تغییر از is_completed=True
            ).order_by('-completed_at').first()
            if last_response:
                return last_response.completed_at
        return None


class QuestionnaireDetailSerializer(serializers.ModelSerializer):
    """Detailed serializer for individual questionnaire views"""
    questions = QuestionSerializer(many=True, read_only=True)
    categories = serializers.SerializerMethodField()
    total_questions = serializers.SerializerMethodField()
    user_statistics = serializers.SerializerMethodField()
    
    class Meta:
        model = Questionnaire
        fields = [
            'id', 'name', 'description',  # حذف فیلدهای ناموجود
            'questions', 'categories',
            'total_questions', 'user_statistics', 'is_active',
            'created_at'  # حذف updated_at
        ]
        read_only_fields = ['id', 'created_at']
    
    def get_categories(self, obj):
        categories = QuestionCategory.objects.filter(
            questions__questionnaire=obj
        ).distinct().order_by('order')
        return QuestionCategorySerializer(categories, many=True).data
    
    def get_total_questions(self, obj):
        return obj.questions.count()
    
    def get_user_statistics(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            responses = QuestionnaireResponse.objects.filter(
                user=request.user,
                questionnaire=obj,
                status='completed'  # تغییر
            )
            
            if responses.exists():
                return {
                    'total_completions': responses.count(),
                    'last_completion': responses.order_by('-completed_at').first().completed_at,
                    'average_total_score': responses.aggregate(
                        avg_score=Avg('total_score')
                    )['avg_score']
                }
        return None


class AnswerSerializer(serializers.ModelSerializer):
    """Serializer for individual answers"""
    question_text = serializers.CharField(source='question.text', read_only=True)
    question_number = serializers.IntegerField(source='question.question_number', read_only=True)
    category_name = serializers.CharField(source='question.category.name', read_only=True)
    
    class Meta:
        model = Answer
        fields = [
            'id', 'response', 'question', 'question_text',
            'question_number', 'category_name', 'score'
        ]
        read_only_fields = ['id']
    
    def validate_score(self, value):
        if value < 0 or value > 4:
            raise serializers.ValidationError("Score must be between 0 and 4")
        return value


class BulkAnswerSerializer(serializers.Serializer):
    """Serializer for submitting multiple answers at once"""
    answers = serializers.ListField(
        child=serializers.DictField(),
        allow_empty=False
    )
    
    def validate_answers(self, value):
        for answer in value:
            if 'question' not in answer or 'score' not in answer:
                raise serializers.ValidationError(
                    "Each answer must have 'question' and 'score' fields"
                )
            
            score = answer.get('score')
            if not isinstance(score, int) or score < 0 or score > 4:
                raise serializers.ValidationError(
                    f"Score must be an integer between 0 and 4. Got: {score}"
                )
        
        return value


class QuestionnaireResponseSerializer(serializers.ModelSerializer):
    """Basic serializer for response list views"""
    questionnaire_name = serializers.CharField(source='questionnaire.name', read_only=True)
    answered_count = serializers.SerializerMethodField()
    total_questions = serializers.SerializerMethodField()
    progress_percentage = serializers.SerializerMethodField()
    is_completed = serializers.SerializerMethodField()  # محاسبه از status
    
    class Meta:
        model = QuestionnaireResponse
        fields = [
            'id', 'questionnaire', 'questionnaire_name', 'user',
            'total_score', 'category_scores',  # حذف فیلدهای ناموجود
            'status', 'is_completed', 'answered_count',
            'total_questions', 'progress_percentage',
            'started_at', 'completed_at'  # تغییر از created_at
        ]
        read_only_fields = [
            'id', 'user', 'total_score', 'category_scores', 'started_at'
        ]
    
    def get_is_completed(self, obj):
        return obj.status == 'completed'
    
    def get_answered_count(self, obj):
        return obj.answers.count()
    
    def get_total_questions(self, obj):
        return obj.questionnaire.questions.count()
    
    def get_progress_percentage(self, obj):
        total = obj.questionnaire.questions.count()
        if total == 0:
            return 0
        answered = obj.answers.count()
        return round((answered / total) * 100, 1)


class QuestionnaireResponseDetailSerializer(serializers.ModelSerializer):
    """Detailed serializer for individual response views"""
    questionnaire = QuestionnaireSerializer(read_only=True)
    answers = AnswerSerializer(many=True, read_only=True)
    progress = serializers.SerializerMethodField()
    is_completed = serializers.SerializerMethodField()
    
    class Meta:
        model = QuestionnaireResponse
        fields = [
            'id', 'questionnaire', 'user', 'answers',
            'total_score', 'category_scores', 'status',
            'is_completed', 'progress',
            'started_at', 'completed_at'  # تغییر
        ]
        read_only_fields = [
            'id', 'user', 'total_score', 'category_scores',
            'started_at'
        ]
    
    def get_is_completed(self, obj):
        return obj.status == 'completed'
    
    def get_progress(self, obj):
        total_questions = obj.questionnaire.questions.count()
        answered_questions = obj.answers.count()
        
        unanswered_questions = obj.questionnaire.questions.exclude(
            id__in=obj.answers.values_list('question_id', flat=True)
        ).values('id', 'question_number', 'text', 'category__name')
        
        return {
            'total_questions': total_questions,
            'answered_questions': answered_questions,
            'remaining_questions': total_questions - answered_questions,
            'percentage': round((answered_questions / total_questions) * 100, 1) if total_questions > 0 else 0,
            'unanswered_questions': list(unanswered_questions)
        }
