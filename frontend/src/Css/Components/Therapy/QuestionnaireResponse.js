// QuestionnaireResponse.js - نسخه اصلاح شده

import React, { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Container,
  Card,
  CardContent,
  Typography,
  Button,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  FormLabel,
  LinearProgress,
  Alert,
  Chip,
  Stack,
  Divider,
  CircularProgress,
  Snackbar,
} from "@mui/material";
import {
  ArrowBack,
  ArrowForward,
  Check,
  RadioButtonUnchecked,
  RadioButtonChecked,
  CheckCircle,
  Error as ErrorIcon,
  Info,
} from "@mui/icons-material";
import therapyService from "../../../Services/therapyservices";
import { MS_GRADIENTS } from "../../../utils/Constant";

const QuestionnaireResponse = () => {
  const { responseId } = useParams();
  const navigate = useNavigate();

  // States
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  // ✅ Snackbar state برای نوتیفیکیشن‌های غیرمزاحم
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success", // success, error, warning, info
  });

  // Data states
  const [response, setResponse] = useState(null);
  const [questionnaire, setQuestionnaire] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [progress, setProgress] = useState({
    total: 0,
    answered: 0,
    percentage: 0,
  });

  // Refs for auto-save
  const saveTimeoutRef = useRef(null);
  const lastSavedAnswerRef = useRef({});

  // ✅ تابع نمایش Snackbar
  const showNotification = (message, severity = "success") => {
    setSnackbar({
      open: true,
      message,
      severity,
    });
  };

  // ✅ تابع بستن Snackbar
  const handleSnackbarClose = (event, reason) => {
    if (reason === "clickaway") {
      return;
    }
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  // Load initial data
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // 1. دریافت اطلاعات response
      const responseData = await therapyService.getResponseDetail(responseId);
      const responseInfo = responseData.data;
      setResponse(responseInfo);

      // 2. دریافت اطلاعات questionnaire
      const questionnaireId =
        typeof responseInfo.questionnaire === "object"
          ? responseInfo.questionnaire.id
          : responseInfo.questionnaire;

      console.log("Questionnaire ID:", questionnaireId);

      const questionnaireData = await therapyService.getQuestionnaireDetail(
        questionnaireId
      );
      setQuestionnaire(questionnaireData.data);

      // 3. دریافت سوالات
      const questionsData = await therapyService.getQuestionnaireQuestions(
        questionnaireId
      );
      const questionsArray = questionsData.data;

      console.log(`📊 Loaded ${questionsArray.length} questions`);
      setQuestions(questionsArray);

      // 4. دریافت progress و پاسخ‌های قبلی
      const progressData = await therapyService.getResponseProgress(responseId);
      setProgress({
        total: progressData.data.total_questions,
        answered: progressData.data.answered_questions,
        percentage: progressData.data.overall_percent,
      });

      // 5. ✅ اصلاح شده - تبدیل پاسخ‌های موجود به فرمت answers با پشتیبانی از 0
      if (responseInfo.answers && responseInfo.answers.length > 0) {
        const answersMap = {};
        responseInfo.answers.forEach((answer) => {
          // ✅ ذخیره به صورت عدد، نه رشته
          answersMap[answer.question] = answer.score;
        });
        setAnswers(answersMap);
        lastSavedAnswerRef.current = { ...answersMap };
      }
    } catch (err) {
      console.error("Error loading data:", err);
      setError(err.response?.data?.message || "خطا در بارگذاری اطلاعات");
    } finally {
      setLoading(false);
    }
  }, [responseId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // ✅ اصلاح شده - Auto-save answer با پشتیبانی از score=0
  const saveAnswer = useCallback(
    async (questionId, score) => {
      // لغو تایمر قبلی
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }

      // نشان دادن وضعیت saving
      setSaving(true);

      // تنظیم تایمر جدید برای ذخیره با تاخیر
      saveTimeoutRef.current = setTimeout(async () => {
        try {
          await therapyService.submitAnswer(responseId, questionId, score);

          // به‌روزرسانی ref آخرین ذخیره
          lastSavedAnswerRef.current[questionId] = score;

          // به‌روزرسانی progress
          const progressData = await therapyService.getResponseProgress(
            responseId
          );
          setProgress({
            total: progressData.data.total_questions,
            answered: progressData.data.answered_questions,
            percentage: progressData.data.overall_percent,
          });

          // ✅ نمایش Snackbar به جای Alert
          showNotification("✓ پاسخ ذخیره شد", "success");
        } catch (err) {
          console.error("Error saving answer:", err);
          showNotification("خطا در ذخیره پاسخ", "error");
        } finally {
          setSaving(false);
        }
      }, 800); // تاخیر 0.8 ثانیه برای ذخیره
    },
    [responseId]
  );

  // ✅ اصلاح شده - Handle answer selection با پشتیبانی از 0
  const handleAnswerChange = (questionId, score) => {
    const numericScore = parseInt(score, 10);

    console.log("📝 Saving answer:", { questionId, score: numericScore });

    // ✅ به‌روزرسانی state با عدد
    setAnswers((prev) => ({
      ...prev,
      [questionId]: numericScore,
    }));

    // ذخیره خودکار
    saveAnswer(questionId, numericScore);
  };

  // Navigate between questions
  const goToQuestion = (index) => {
    if (index >= 0 && index < questions.length) {
      setCurrentQuestionIndex(index);
    }
  };

  const goNext = () => goToQuestion(currentQuestionIndex + 1);
  const goPrevious = () => goToQuestion(currentQuestionIndex - 1);

  // Complete questionnaire
  const handleComplete = async () => {
    try {
      setLoading(true);

      // ✅ اصلاح شده - بررسی تکمیل همه سوالات با پشتیبانی از 0
      const unansweredCount = questions.filter((q) => {
        const answer = answers[q.id];
        return answer === undefined || answer === null || answer === "";
      }).length;

      if (unansweredCount > 0) {
        showNotification(
          `هنوز ${unansweredCount} سوال بی‌پاسخ مانده است`,
          "warning"
        );
        setLoading(false);
        return;
      }

      await therapyService.completeResponse(responseId);
      navigate("/therapy/history", {
        state: { message: "پرسشنامه با موفقیت تکمیل شد" },
      });
    } catch (err) {
      console.error("Error completing questionnaire:", err);
      showNotification(
        err.response?.data?.message || "خطا در تکمیل پرسشنامه",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  // ✅ اصلاح شده - تابع بررسی پاسخ داده شدن با پشتیبانی از 0
  const isQuestionAnswered = (questionId) => {
    const answer = answers[questionId];
    return answer !== undefined && answer !== null && answer !== "";
  };

  // ✅ اصلاح شده - بررسی همه پاسخ‌ها
  const allAnswered = questions.every((q) => isQuestionAnswered(q.id));

  // Loading state
  if (loading && !questions.length) {
    return (
      <Container maxWidth="md" sx={{ mt: 4, textAlign: "center" }}>
        <CircularProgress />
        <Typography sx={{ mt: 2 }}>در حال بارگذاری...</Typography>
      </Container>
    );
  }

  // Error state
  if (!loading && !questions.length) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Alert severity="error">{error || "سوالی یافت نشد"}</Alert>
        <Button onClick={() => navigate("/therapy")} sx={{ mt: 2 }}>
          بازگشت
        </Button>
      </Container>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const isAnswered = isQuestionAnswered(currentQuestion?.id);
  const isFirstQuestion = currentQuestionIndex === 0;
  const isLastQuestion = currentQuestionIndex === questions.length - 1;

  // سوالات بی‌پاسخ
  const unansweredQuestions = questions.filter(
    (q) => !isQuestionAnswered(q.id)
  );

  // گزینه‌های پاسخ
  const answerOptions = [
    { value: 0, label: "هرگز", color: "#4caf50" },
    { value: 1, label: "به ندرت", color: "#8bc34a" },
    { value: 2, label: "گاهی اوقات", color: "#ffeb3b" },
    { value: 3, label: "اغلب", color: "#ff9800" },
    { value: 4, label: "تقریباً همیشه", color: "#f44336" },
  ];

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      {/* ✅ Snackbar برای نوتیفیکیشن‌های غیرمزاحم */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={2000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        sx={{ mt: 8 }}
      >
        <Alert
          onClose={handleSnackbarClose}
          severity={snackbar.severity}
          variant="filled"
          sx={{
            width: "100%",
            boxShadow: 3,
            "& .MuiAlert-icon": {
              fontSize: 24,
            },
          }}
          icon={
            snackbar.severity === "success" ? (
              <CheckCircle />
            ) : snackbar.severity === "error" ? (
              <ErrorIcon />
            ) : (
              <Info />
            )
          }
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      {/* Header */}
      <Card
        sx={{
          mb: 3,
          background: MS_GRADIENTS.physical,
        }}
      >
        <CardContent>
          <Typography variant="h5" color="white" gutterBottom>
            {questionnaire?.title || "پرسشنامه"}
          </Typography>
          <Typography variant="body2" color="white" sx={{ opacity: 0.9 }}>
            {questionnaire?.description}
          </Typography>
        </CardContent>
      </Card>

      {/* Progress */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            mb={2}
          >
            <Stack direction="row" alignItems="center" spacing={1}>
              <Typography variant="body2" color="text.secondary">
                پیشرفت کلی
              </Typography>
              {/* ✅ نشانگر ذخیره‌سازی کوچک */}
              {saving && (
                <CircularProgress size={16} thickness={5} color="primary" />
              )}
            </Stack>
            <Chip
              label={`${progress.answered} از ${progress.total} سوال`}
              color={allAnswered ? "success" : "primary"}
              size="small"
            />
          </Stack>
          <LinearProgress
            variant="determinate"
            value={progress.percentage}
            sx={{ height: 8, borderRadius: 4 }}
          />
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ mt: 1, display: "block" }}
          >
            {Math.round(progress.percentage)}% تکمیل شده
          </Typography>
        </CardContent>
      </Card>

      {/* نمایش سوالات بی‌پاسخ */}
      {unansweredQuestions.length > 0 && (
        <Card sx={{ mb: 3, bgcolor: "#fff8e1" }}>
          <CardContent>
            <Stack direction="row" alignItems="center" spacing={1} mb={1}>
              <Info color="warning" />
              <Typography
                variant="body2"
                fontWeight="bold"
                color="warning.dark"
              >
                سوالاتی که هنوز پاسخ نداده‌اید:
              </Typography>
            </Stack>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
              {unansweredQuestions.map((q) => (
                <Chip
                  key={q.id}
                  label={questions.indexOf(q) + 1}
                  size="small"
                  color="warning"
                  variant="outlined"
                  onClick={() => goToQuestion(questions.indexOf(q))}
                  sx={{
                    cursor: "pointer",
                    fontWeight: "bold",
                    minWidth: 36,
                    "&:hover": {
                      bgcolor: "warning.light",
                      color: "warning.contrastText",
                    },
                  }}
                />
              ))}
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Question Card */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            سوال {currentQuestionIndex + 1} از {questions.length}
          </Typography>

          <Typography variant="body1" sx={{ mb: 2 }}>
            {currentQuestion?.text}
          </Typography>

          <Divider sx={{ my: 2 }} />

          {/* Answer Options */}
          <FormControl component="fieldset" sx={{ width: "100%" }}>
            <FormLabel component="legend">پاسخ شما</FormLabel>
            <RadioGroup
              value={
                answers[currentQuestion?.id] !== undefined
                  ? answers[currentQuestion.id]
                  : ""
              }
              onChange={(e) =>
                handleAnswerChange(currentQuestion.id, e.target.value)
              }
            >
              {answerOptions.map((opt) => (
                <FormControlLabel
                  key={opt.value}
                  value={opt.value}
                  control={
                    <Radio
                      icon={<RadioButtonUnchecked />}
                      checkedIcon={<RadioButtonChecked />}
                    />
                  }
                  label={opt.label}
                  sx={{
                    border: "1px solid #ddd",
                    borderRadius: 2,
                    px: 1,
                    my: 1,
                    "& .MuiFormControlLabel-label": {
                      fontSize: 15,
                    },
                  }}
                />
              ))}
            </RadioGroup>
          </FormControl>
        </CardContent>
      </Card>

      {/* Navigation Buttons */}
      <Stack direction="row" justifyContent="space-between" sx={{ mb: 3 }}>
        <Button
          variant="outlined"
          startIcon={<ArrowBack />}
          disabled={isFirstQuestion}
          onClick={goPrevious}
        >
          قبلی
        </Button>

        {!isLastQuestion ? (
          <Button
            variant="contained"
            endIcon={<ArrowForward />}
            onClick={goNext}
          >
            بعدی
          </Button>
        ) : (
          <Button
            variant="contained"
            color="success"
            endIcon={<Check />}
            onClick={handleComplete}
            disabled={!allAnswered}
          >
            پایان
          </Button>
        )}
      </Stack>
    </Container>
  );
};

export default QuestionnaireResponse;
