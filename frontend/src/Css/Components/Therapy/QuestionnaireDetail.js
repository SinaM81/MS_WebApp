import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Container,
  Card,
  CardContent,
  Typography,
  Button,
  Box,
  CircularProgress,
  Alert,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Paper,
  Grid,
  LinearProgress,
} from "@mui/material";
import {
  PlayArrow,
  Timer,
  QuestionAnswer,
  CheckCircle,
  Info,
  ArrowBack,
  RestartAlt,
  Assessment,
} from "@mui/icons-material";
import therapyService from "../../../Services/therapyservices";

const QuestionnaireDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [questionnaire, setQuestionnaire] = useState(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadQuestionnaireDetail();
  }, [id]);

  const loadQuestionnaireDetail = async () => {
    try {
      setLoading(true);
      const response = await therapyService.getQuestionnaireDetail(id);
      console.log("Questionnaire loaded:", response.data);
      setQuestionnaire(response.data);
    } catch (err) {
      console.error("Error loading questionnaire:", err);
      setError("خطا در بارگذاری اطلاعات پرسشنامه");
    } finally {
      setLoading(false);
    }
  };

  const handleStart = async () => {
    try {
      setStarting(true);
      setError(null);

      console.log("Starting questionnaire:", id);
      const response = await therapyService.startQuestionnaire(id);

      console.log("Full API response:", response);
      console.log("Response data:", response.data);
      console.log("Response ID:", response.data?.id);

      // ✅ بررسی صحیح ID
      const responseId = response.data?.id;

      if (!responseId) {
        console.error("No response ID found in:", response.data);
        setError("خطا در ایجاد پاسخ جدید");
        return;
      }

      // ✅ هدایت به صفحه پاسخگویی
      const targetUrl = `/therapy/questionnaire/${id}/response/${responseId}`;
      console.log("Navigating to:", targetUrl);

      // استفاده از window.location برای اطمینان از reload کامل
      window.location.href = targetUrl;
    } catch (err) {
      console.error("Error starting questionnaire:", err);
      setError(err.response?.data?.detail || "خطا در شروع پرسشنامه");
    } finally {
      setStarting(false);
    }
  };

  const handleContinue = () => {
    const responseId = questionnaire?.user_statistics?.latest_response?.id;
    if (responseId) {
      // استفاده از window.location برای اطمینان
      window.location.href = `/therapy/questionnaire/${id}/response/${responseId}`;
    }
  };

  const handleViewResults = (responseId) => {
    navigate(`/therapy/questionnaire/${id}/results/${responseId}`);
  };

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          minHeight="400px"
        >
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  if (!questionnaire) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Alert severity="error">پرسشنامه یافت نشد</Alert>
        <Button
          variant="outlined"
          startIcon={<ArrowBack />}
          onClick={() => navigate("/therapy/tests")}
          sx={{ mt: 2 }}
        >
          بازگشت به لیست
        </Button>
      </Container>
    );
  }

  const stats = questionnaire.user_statistics;
  const hasInProgressResponse =
    stats?.latest_response?.status === "in_progress";
  const completedResponses = stats?.completed_responses || [];

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Header Card */}
      <Card elevation={3} sx={{ mb: 4 }}>
        <CardContent sx={{ p: 4 }}>
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="flex-start"
            flexWrap="wrap"
            gap={2}
          >
            <Box flex={1}>
              <Typography variant="h4" fontWeight="bold" gutterBottom>
                {questionnaire.title || questionnaire.name}
              </Typography>

              {questionnaire.description && (
                <Typography variant="body1" color="text.secondary" paragraph>
                  {questionnaire.description}
                </Typography>
              )}

              <Box display="flex" gap={1} flexWrap="wrap" mt={2}>
                <Chip
                  icon={<QuestionAnswer />}
                  label={`${questionnaire.questions_count || 0} سوال`}
                  color="primary"
                  variant="outlined"
                />
                <Chip
                  icon={<Timer />}
                  label={`${questionnaire.estimated_time || "15-20"} دقیقه`}
                  color="secondary"
                  variant="outlined"
                />
                {questionnaire.category && (
                  <Chip label={questionnaire.category} variant="filled" />
                )}
              </Box>
            </Box>

            <Box>
              {hasInProgressResponse ? (
                <Button
                  variant="contained"
                  size="large"
                  startIcon={<RestartAlt />}
                  onClick={handleContinue}
                  disabled={starting}
                  sx={{ minWidth: 200 }}
                >
                  ادامه پرسشنامه
                </Button>
              ) : (
                <Button
                  variant="contained"
                  size="large"
                  startIcon={
                    starting ? <CircularProgress size={20} /> : <PlayArrow />
                  }
                  onClick={handleStart}
                  disabled={starting}
                  sx={{ minWidth: 200 }}
                >
                  {starting ? "در حال ایجاد..." : "شروع پرسشنامه"}
                </Button>
              )}
            </Box>
          </Box>
        </CardContent>
      </Card>

      <Grid container spacing={3}>
        {/* Instructions */}
        {questionnaire.instructions && (
          <Grid item xs={12} md={6}>
            <Paper elevation={1} sx={{ p: 3, height: "100%" }}>
              <Typography
                variant="h6"
                gutterBottom
                sx={{ display: "flex", alignItems: "center", gap: 1 }}
              >
                <Info color="primary" />
                راهنمای تکمیل
              </Typography>
              <Divider sx={{ my: 2 }} />
              <Typography variant="body2" color="text.secondary">
                {questionnaire.instructions}
              </Typography>
            </Paper>
          </Grid>
        )}

        {/* User Statistics */}
        {stats && (
          <Grid item xs={12} md={questionnaire.instructions ? 6 : 12}>
            <Paper elevation={1} sx={{ p: 3, height: "100%" }}>
              <Typography
                variant="h6"
                gutterBottom
                sx={{ display: "flex", alignItems: "center", gap: 1 }}
              >
                <Assessment color="primary" />
                آمار شما
              </Typography>
              <Divider sx={{ my: 2 }} />

              {/* Latest Response Status */}
              {hasInProgressResponse && (
                <Alert severity="info" sx={{ mb: 2 }}>
                  شما یک پرسشنامه ناتمام دارید
                  <LinearProgress
                    variant="determinate"
                    value={
                      (stats.latest_response.answers_count /
                        questionnaire.questions_count) *
                      100
                    }
                    sx={{ mt: 1 }}
                  />
                  <Typography variant="caption" display="block" mt={1}>
                    {stats.latest_response.answers_count} از{" "}
                    {questionnaire.questions_count} سوال پاسخ داده شده
                  </Typography>
                </Alert>
              )}

              {/* Completed Responses */}
              {completedResponses.length > 0 && (
                <>
                  <Typography variant="subtitle2" gutterBottom>
                    پاسخ‌های تکمیل شده ({completedResponses.length})
                  </Typography>
                  <List dense>
                    {completedResponses.map((response) => (
                      <ListItem
                        key={response.id}
                        secondaryAction={
                          <Button
                            size="small"
                            onClick={() => handleViewResults(response.id)}
                          >
                            مشاهده نتایج
                          </Button>
                        }
                      >
                        <ListItemIcon>
                          <CheckCircle color="success" fontSize="small" />
                        </ListItemIcon>
                        <ListItemText
                          primary={`امتیاز: ${response.total_score || 0}`}
                          secondary={new Date(
                            response.completed_at
                          ).toLocaleDateString("fa-IR")}
                        />
                      </ListItem>
                    ))}
                  </List>
                </>
              )}

              {!hasInProgressResponse && completedResponses.length === 0 && (
                <Typography variant="body2" color="text.secondary">
                  شما هنوز این پرسشنامه را تکمیل نکرده‌اید
                </Typography>
              )}
            </Paper>
          </Grid>
        )}

        {/* Additional Info */}
        {questionnaire.additional_info && (
          <Grid item xs={12}>
            <Paper elevation={1} sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                اطلاعات تکمیلی
              </Typography>
              <Divider sx={{ my: 2 }} />
              <Typography variant="body2" color="text.secondary">
                {questionnaire.additional_info}
              </Typography>
            </Paper>
          </Grid>
        )}
      </Grid>

      {/* Back Button */}
      <Box mt={4}>
        <Button
          variant="outlined"
          startIcon={<ArrowBack />}
          onClick={() => navigate("/therapy/tests")}
        >
          بازگشت به لیست پرسشنامه‌ها
        </Button>
      </Box>
    </Container>
  );
};

export default QuestionnaireDetail;
