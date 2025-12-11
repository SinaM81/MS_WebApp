// TestCategories.jsx

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActionArea,
  Chip,
  Stack,
  IconButton,
  Tooltip,
  Skeleton,
  Alert,
  Button,
  LinearProgress,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { useNavigate } from "react-router-dom";

// آیکون‌ها
import PsychologyOutlinedIcon from "@mui/icons-material/PsychologyOutlined";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import RefreshIcon from "@mui/icons-material/Refresh";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import { therapyService } from "../../../Services/therapyservices";
import { MS_COLORS, MS_GRADIENTS } from "../../../utils/Constant";

const TestCategories = () => {
  const navigate = useNavigate();
  const [questionnaires, setQuestionnaires] = useState([]);
  const [userHistory, setUserHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hoveredCard, setHoveredCard] = useState(null);

  // Fetch questionnaires and user history
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);

    try {
      // Fetch both questionnaires and user history in parallel
      const [questionnairesRes, historyRes] = await Promise.all([
        therapyService.getQuestionnaires(),
        therapyService.getUserHistory(),
      ]);

      // Handle both array responses and paginated responses
      const questionnairesData =
        questionnairesRes.data?.results || questionnairesRes.data || [];
      const historyData = historyRes.data?.results || historyRes.data || [];

      setQuestionnaires(questionnairesData);
      setUserHistory(historyData);
    } catch (err) {
      console.error("Error fetching data:", err);
      setError("خطا در دریافت اطلاعات. لطفاً دوباره تلاش کنید.");
    } finally {
      setLoading(false);
    }
  };

  // محاسبه آمار برای هر پرسشنامه
  const getQuestionnaireStats = (questionnaire) => {
    const responses = userHistory.filter(
      (response) => response.questionnaire === questionnaire.id
    );

    const completed = responses.filter((r) => r.status === "completed").length;
    const inProgress = responses.filter(
      (r) => r.status === "in_progress"
    ).length;
    const started = responses.filter((r) => r.status === "started").length;

    // آخرین پاسخ بر اساس started_at
    const lastResponse = responses.sort(
      (a, b) => new Date(b.started_at) - new Date(a.started_at)
    )[0];

    return {
      completed,
      inProgress: inProgress + started, // ترکیب started و in_progress
      totalAttempts: responses.length,
      lastResponse,
      canRetake:
        !lastResponse ||
        (lastResponse.status === "completed" &&
          daysSinceLastResponse(lastResponse) >= 7),
    };
  };

  // محاسبه تعداد روز از آخرین پاسخ
  const daysSinceLastResponse = (response) => {
    if (!response) return Infinity;
    const lastDate = new Date(response.completed_at || response.started_at);
    const today = new Date();
    const diffTime = Math.abs(today - lastDate);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  // محاسبه درصد پیشرفت کلی
  const calculateOverallProgress = (questionnaire) => {
    const stats = getQuestionnaireStats(questionnaire);
    if (stats.totalAttempts === 0) return 0;

    // اگر حداقل یکبار کامل شده، 100٪
    if (stats.completed > 0) return 100;

    // اگر در حال انجام است، از progress_percentage استفاده کن
    if (stats.lastResponse && stats.lastResponse.status !== "completed") {
      return stats.lastResponse.progress_percentage || 0;
    }

    return 0;
  };

  // تبدیل تاریخ به فارسی
  const formatPersianDate = (dateString) => {
    if (!dateString) return "—";
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(date);
  };

  // محاسبه زمان باقی‌مانده برای تکرار
  const getRemainingDays = (lastResponse) => {
    if (!lastResponse || lastResponse.status !== "completed") return null;
    const days = daysSinceLastResponse(lastResponse);
    const remaining = 7 - days;
    return remaining > 0 ? remaining : 0;
  };

  // مدیریت کلیک روی کارت
  const handleQuestionnaireClick = async (questionnaire) => {
    const stats = getQuestionnaireStats(questionnaire);

    // اگر پاسخ ناتمام دارد، ادامه بده
    if (stats.lastResponse && stats.lastResponse.status !== "completed") {
      // اگر پاسخ ناتمام دارد، به صفحه جزئیات برود و آنجا تصمیم بگیرد
      navigate(`/therapy/questionnaire/${questionnaire.id}`);
    } else {
      // به صفحه جزئیات پرسشنامه برود
      navigate(`/therapy/questionnaire/${questionnaire.id}`);
    }
  };

  // نمایش اسکلتون در حالت لودینگ
  if (loading) {
    return (
      <Box>
        <Stack spacing={2} mb={3}>
          <Skeleton variant="text" width={200} height={40} />
          <Skeleton variant="text" width={300} height={20} />
        </Stack>
        <Grid container spacing={2.5}>
          {[1, 2, 3].map((item) => (
            <Grid item xs={12} md={4} key={item}>
              <Skeleton variant="rounded" height={280} />
            </Grid>
          ))}
        </Grid>
      </Box>
    );
  }

  // نمایش خطا
  if (error) {
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" size="small" onClick={fetchData}>
            <RefreshIcon sx={{ mr: 0.5 }} fontSize="small" />
            تلاش مجدد
          </Button>
        }
      >
        {error}
      </Alert>
    );
  }

  // نمایش پیام خالی
  if (questionnaires.length === 0) {
    return (
      <Alert severity="info">هیچ پرسشنامه‌ای در حال حاضر موجود نیست.</Alert>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        mb={3}
      >
        <Box>
          <Typography variant="h5" fontWeight="600" color={MS_COLORS.secondary}>
            پرسشنامه‌های ارزیابی
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            پرسشنامه مناسب خود را انتخاب کنید
          </Typography>
        </Box>

        <Stack direction="row" spacing={1}>
          <Tooltip title="بازخوانی">
            <IconButton
              size="small"
              onClick={fetchData}
              sx={{ color: MS_COLORS.primary }}
            >
              <RefreshIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="راهنمای انتخاب پرسشنامه">
            <IconButton size="small" sx={{ color: MS_COLORS.primary }}>
              <InfoOutlinedIcon />
            </IconButton>
          </Tooltip>
        </Stack>
      </Stack>

      {/* Questionnaires Grid */}
      <Grid container spacing={2.5}>
        {questionnaires.map((questionnaire, index) => {
          const stats = getQuestionnaireStats(questionnaire);
          const progress = calculateOverallProgress(questionnaire);
          const isNew = stats.totalAttempts === 0;
          const hasIncomplete =
            stats.lastResponse && stats.lastResponse.status !== "completed";
          const remainingDays = getRemainingDays(stats.lastResponse);

          return (
            <Grid item xs={12} sm={6} md={4} key={questionnaire.id}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -5 }}
                onHoverStart={() => setHoveredCard(questionnaire.id)}
                onHoverEnd={() => setHoveredCard(null)}
              >
                <Card
                  elevation={hoveredCard === questionnaire.id ? 8 : 1}
                  sx={{
                    height: "100%",
                    borderRadius: 2.5,
                    position: "relative",
                    overflow: "visible",
                    transition: "all 0.3s ease",
                    border: "1px solid",
                    borderColor:
                      hoveredCard === questionnaire.id
                        ? alpha(MS_COLORS.primary, 0.3)
                        : "divider",
                    "&:hover": {
                      borderColor: alpha(MS_COLORS.primary, 0.3),
                    },
                    opacity: remainingDays > 0 ? 0.8 : 1,
                    cursor: remainingDays > 0 ? "not-allowed" : "pointer",
                  }}
                >
                  {/* Status Badge */}
                  {(isNew || hasIncomplete || remainingDays > 0) && (
                    <Chip
                      label={
                        isNew
                          ? "جدید"
                          : hasIncomplete
                          ? "ناتمام"
                          : remainingDays > 0
                          ? `${remainingDays} روز باقیمانده`
                          : ""
                      }
                      size="small"
                      color={
                        isNew
                          ? "success"
                          : hasIncomplete
                          ? "warning"
                          : "default"
                      }
                      icon={
                        remainingDays > 0 ? (
                          <AccessTimeIcon sx={{ fontSize: 16 }} />
                        ) : null
                      }
                      sx={{
                        position: "absolute",
                        top: -10,
                        right: 16,
                        fontWeight: "600",
                        fontSize: "0.7rem",
                        height: 24,
                        "& .MuiChip-label": { px: 1.5 },
                      }}
                    />
                  )}

                  <CardActionArea
                    onClick={() =>
                      remainingDays === 0 || !remainingDays
                        ? handleQuestionnaireClick(questionnaire)
                        : null
                    }
                    disabled={remainingDays > 0}
                    sx={{ height: "100%" }}
                  >
                    <CardContent sx={{ p: 2.5, height: "100%" }}>
                      <Stack spacing={2} height="100%">
                        {/* Header with Icon */}
                        <Stack
                          direction="row"
                          spacing={2}
                          alignItems="flex-start"
                        >
                          <Box
                            sx={{
                              width: 48,
                              height: 48,
                              borderRadius: 2,
                              background:
                                index % 2 === 0
                                  ? MS_GRADIENTS.mental
                                  : MS_GRADIENTS.physical,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: "white",
                              flexShrink: 0,
                            }}
                          >
                            <AssignmentOutlinedIcon />
                          </Box>

                          <Box flex={1}>
                            <Typography
                              variant="h6"
                              fontWeight="600"
                              color={MS_COLORS.secondary}
                              gutterBottom
                            >
                              {questionnaire.name}
                            </Typography>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              sx={{
                                display: "-webkit-box",
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: "vertical",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                lineHeight: 1.5,
                              }}
                            >
                              {questionnaire.description}
                            </Typography>
                          </Box>
                        </Stack>

                        {/* Questions Info */}
                        <Stack direction="row" spacing={2}>
                          <Chip
                            icon={
                              <PsychologyOutlinedIcon sx={{ fontSize: 16 }} />
                            }
                            label={`${questionnaire.total_questions} سوال`}
                            size="small"
                            variant="outlined"
                            sx={{ height: 22, fontSize: "0.75rem" }}
                          />
                          {questionnaire.response_count > 0 && (
                            <Chip
                              icon={
                                <CheckCircleOutlineIcon sx={{ fontSize: 16 }} />
                              }
                              label={`${questionnaire.response_count} بار`}
                              size="small"
                              variant="outlined"
                              color="success"
                              sx={{ height: 22, fontSize: "0.75rem" }}
                            />
                          )}
                        </Stack>

                        {/* Progress Bar */}
                        {progress > 0 && (
                          <Box>
                            <Stack
                              direction="row"
                              justifyContent="space-between"
                              mb={0.5}
                            >
                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                {hasIncomplete ? "در حال انجام" : "تکمیل شده"}
                              </Typography>
                              <Typography
                                variant="caption"
                                fontWeight="600"
                                color={
                                  hasIncomplete
                                    ? "warning.main"
                                    : "success.main"
                                }
                              >
                                {progress}%
                              </Typography>
                            </Stack>
                            <LinearProgress
                              variant="determinate"
                              value={progress}
                              sx={{
                                height: 6,
                                borderRadius: 3,
                                backgroundColor: alpha(
                                  MS_COLORS.secondary,
                                  0.1
                                ),
                                "& .MuiLinearProgress-bar": {
                                  borderRadius: 3,
                                  backgroundColor: hasIncomplete
                                    ? MS_COLORS.warning
                                    : MS_COLORS.success,
                                },
                              }}
                            />
                          </Box>
                        )}

                        {/* Latest Attempt Info */}
                        {stats.lastResponse && (
                          <Box mt={1}>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              آخرین پاسخ:{" "}
                              <b>
                                {formatPersianDate(
                                  stats.lastResponse.started_at
                                )}
                              </b>{" "}
                              {stats.lastResponse.status === "completed" && (
                                <CheckCircleOutlineIcon
                                  fontSize="inherit"
                                  sx={{
                                    color: MS_COLORS.success,
                                    verticalAlign: "middle",
                                    ml: 0.5,
                                  }}
                                />
                              )}
                            </Typography>
                          </Box>
                        )}
                      </Stack>
                    </CardContent>
                  </CardActionArea>
                </Card>
              </motion.div>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
};

export default TestCategories;
