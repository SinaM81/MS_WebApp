# therapy/views.py

from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from django.shortcuts import get_object_or_404
from django.db.models import Avg, Count, Sum
from django.db import transaction

from .models import (
    Questionnaire, QuestionCategory, Question,
    QuestionnaireResponse, Answer
)
from .serializers import (
    QuestionnaireSerializer,
    QuestionnaireDetailSerializer,
    QuestionSerializer,
    QuestionCategorySerializer,
    QuestionnaireResponseSerializer,
    QuestionnaireResponseDetailSerializer,
    AnswerSerializer,
    BulkAnswerSerializer
)


# -------------------------------
# Questionnaire Views
# -------------------------------
class QuestionnaireViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet for questionnaires and user interactions."""
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Questionnaire.objects.filter(is_active=True)

    def get_serializer_class(self):
        return QuestionnaireDetailSerializer if self.action == "retrieve" else QuestionnaireSerializer

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context

    @action(detail=True, methods=['post'], url_path='start-response')
    def start_response(self, request, pk=None):
        """Start or resume a user questionnaire session."""
        questionnaire = self.get_object()
        existing = QuestionnaireResponse.objects.filter(
            user=request.user, questionnaire=questionnaire,
            status__in=['started', 'in_progress']
        ).first()

        if existing:
            ser = QuestionnaireResponseDetailSerializer(existing, context={'request': request})
            return Response({'message': 'Resuming incomplete questionnaire', 'response': ser.data})

        new_session = QuestionnaireResponse.objects.create(
            user=request.user, questionnaire=questionnaire,
            status='started', started_at=timezone.now()
        )
        ser = QuestionnaireResponseDetailSerializer(new_session, context={'request': request})
        return Response({'message': 'New questionnaire started', 'response': ser.data}, status=201)

    @action(detail=True, methods=['get'])
    def history(self, request, pk=None):
        """Return all user's past responses for a questionnaire."""
        questionnaire = self.get_object()
        responses = QuestionnaireResponse.objects.filter(
            user=request.user, questionnaire=questionnaire
        ).order_by('-started_at')
        ser = QuestionnaireResponseSerializer(responses, many=True, context={'request': request})
        return Response({'count': responses.count(), 'results': ser.data})


# -------------------------------
# Question and Category Views
# -------------------------------
class QuestionViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Question.objects.all()
    serializer_class = QuestionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        qs = super().get_queryset()
        qid = self.request.query_params.get('questionnaire')
        cat = self.request.query_params.get('category')
        if qid:
            qs = qs.filter(questionnaire_id=qid)
        if cat:
            qs = qs.filter(category_id=cat)
        return qs.order_by('category__order', 'question_number')


class QuestionCategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = QuestionCategory.objects.all().order_by('order')
    serializer_class = QuestionCategorySerializer
    permission_classes = [permissions.IsAuthenticated]


# -------------------------------
# Questionnaire Response Views
# -------------------------------
class QuestionnaireResponseViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        qs = QuestionnaireResponse.objects.filter(user=self.request.user).order_by('-started_at')
        questionnaire = self.request.query_params.get('questionnaire')
        status_param = self.request.query_params.get('status')
        if questionnaire:
            qs = qs.filter(questionnaire_id=questionnaire)
        if status_param:
            qs = qs.filter(status=status_param)
        return qs

    def get_serializer_class(self):
        return QuestionnaireResponseDetailSerializer if self.action == "retrieve" else QuestionnaireResponseSerializer

    def perform_create(self, serializer):
        serializer.save(user=self.request.user, status='started', started_at=timezone.now())

    @action(detail=True, methods=['post'], url_path='submit-answer')
    def submit_answer(self, request, pk=None):
        """Submit or update a single answer"""
        response_obj = self.get_object()
        
        # Debug logging
        print(f"Received data: {request.data}")
        print(f"Response ID: {response_obj.id}")
        
        question_id = request.data.get('question_id') or request.data.get('question')
        score = request.data.get('score')
        
        if not question_id or score is None:
            return Response(
                {'error': 'question_id and score are required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            # تبدیل score به integer
            score = int(score)
            
            # استفاده از update_or_create برای جلوگیری از خطای unique constraint
            answer, created = Answer.objects.update_or_create(
                response=response_obj,
                question_id=question_id,
                defaults={'score': score}
            )
            
            # Debug logging
            action = "created" if created else "updated"
            print(f"Answer {action} - Question: {question_id}, Score: {score}")
            
            # Serialize و بازگرداندن پاسخ
            from .serializers import AnswerSerializer
            serializer = AnswerSerializer(answer)
            
            return Response({
                'status': 'success',
                'message': f'Answer {action} successfully',
                'answer': serializer.data
            }, status=status.HTTP_200_OK)
            
        except Question.DoesNotExist:
            return Response(
                {'error': f'Question with id {question_id} does not exist'},
                status=status.HTTP_404_NOT_FOUND
            )
        except Exception as e:
            print(f"Error in submit_answer: {str(e)}")
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    # ⚠️ توجه: تمام متدهای زیر باید در همین سطح باشند، نه داخل submit_answer

    @action(detail=True, methods=['post'], url_path='submit-bulk')
    def submit_bulk(self, request, pk=None):
        """Submit several answers at once."""
        response = self.get_object()
        if response.status == 'completed':
            return Response({'error': 'This questionnaire is already completed.'}, status=400)

        ser = BulkAnswerSerializer(data=request.data)
        if not ser.is_valid():
            return Response(ser.errors, status=400)

        created, updated = 0, 0
        with transaction.atomic():
            for ans in ser.validated_data['answers']:
                question = get_object_or_404(
                    Question, id=ans['question'],
                    questionnaire=response.questionnaire
                )
                obj, new = Answer.objects.update_or_create(
                    response=response, question=question,
                    defaults={'score': ans['score']}
                )
                created += new
                updated += (not new)

            if response.status == 'started':
                response.status = 'in_progress'
                response.save(update_fields=['status'])

        return Response({
            'message': 'Bulk answers submitted successfully',
            'created_count': created,
            'updated_count': updated,
            'total': response.answers.count()
        })

    @action(detail=True, methods=['post'])
    def complete(self, request, pk=None):
        """Complete a questionnaire response and calculate scores"""
        response = self.get_object()
        
        if response.status == 'completed':
            return Response(
                {"error": "این پرسشنامه قبلاً تکمیل شده است"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # بررسی تعداد پاسخ‌ها
        total_questions = response.questionnaire.questions.count()
        answered_questions = response.answers.count()
        
        if answered_questions < total_questions:
            return Response(
                {
                    "error": f"لطفاً به همه سوالات پاسخ دهید. {answered_questions} از {total_questions} سوال پاسخ داده شده.",
                    "answered": answered_questions,
                    "total": total_questions
                },
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # استفاده از متد موجود در مدل
        total_score, category_scores = response.calculate_scores()
        
        serializer = self.get_serializer(response)
        return Response({
            'message': 'پرسشنامه با موفقیت تکمیل شد',
            'total_score': total_score,
            'category_scores': category_scores,
            'data': serializer.data
        })
    
    @action(detail=False, methods=['get'])
    def statistics(self, request):
        """Get user statistics"""
        user = request.user
        
        completed_responses = QuestionnaireResponse.objects.filter(
            user=user,
            status='completed'
        )
        
        completed_count = completed_responses.count()
        
        # میانگین امتیاز صحیح
        avg_score = completed_responses.aggregate(
            models.Avg('total_score')
        )['total_score__avg'] or 0
        
        # آخرین نتیجه
        last_response = completed_responses.order_by('-completed_at').first()
        
        return Response({
            'completed': completed_count,
            'avg_score': round(avg_score, 2) if avg_score else 0,
            'last_score': last_response.total_score if last_response else None,
            'last_date': last_response.completed_at if last_response else None,
        })

    @action(detail=True, methods=['delete'])
    def clear(self, request, pk=None):
        """Clear all answers of a non-completed response."""
        response = self.get_object()
        if response.status == 'completed':
            return Response({'error': 'Cannot clear completed questionnaire.'}, status=400)

        count = response.answers.count()
        response.answers.all().delete()
        response.status = 'started'
        response.save(update_fields=['status'])
        return Response({'message': f'{count} answers cleared.'})

    @action(detail=False, methods=['get'])
    def statistics(self, request):
        """Return overall user statistics."""
        qs = self.get_queryset()
        completed = qs.filter(status='completed')
        stats = {
            'total': qs.count(),
            'completed': completed.count(),
            'avg_score': completed.aggregate(avg=Avg('total_score'))['avg'] or 0
        }
        return Response(stats)

    @action(detail=True, methods=['get'], url_path='progress')
    def progress(self, request, pk=None):
        """Detailed progress of current questionnaire."""
        response = self.get_object()
        total = response.questionnaire.questions.count()
        answered = response.answers.count()
        unanswered_ids = response.answers.values_list('question_id', flat=True)
        unanswered = response.questionnaire.questions.exclude(id__in=unanswered_ids).order_by('question_number')

        categories = []
        for cat in QuestionCategory.objects.filter(questions__questionnaire=response.questionnaire).distinct().order_by('order'):
            total_cat = cat.questions.filter(questionnaire=response.questionnaire).count()
            answered_cat = response.answers.filter(question__category=cat).count()
            categories.append({
                'category': cat.name,
                'total': total_cat,
                'answered': answered_cat,
                'percent': round((answered_cat / total_cat) * 100, 1) if total_cat else 0
            })

        return Response({
            'response_id': response.id,
            'status': response.status,
            'total_questions': total,
            'answered_questions': answered,
            'remaining': total - answered,
            'overall_percent': round((answered / total) * 100, 1) if total else 0,
            'category_breakdown': categories,
            'unanswered_questions': QuestionSerializer(unanswered, many=True).data
        })

