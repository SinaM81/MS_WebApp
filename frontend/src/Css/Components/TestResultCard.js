// components/dashboard/TestResultCard.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  Box,
  Typography,
  Button,
  CircularProgress,
  Chip,
  Stack,
  LinearProgress,
} from "@mui/material";
import { Assessment, CalendarToday, TrendingUp } from "@mui/icons-material";
import therapyService from "../../Services/therapyservices";
import { MS_GRADIENTS } from "../../utils/Constant";

const TestResultCard = () => {
  const navigate = useNavigate();
  const [latestTest, setLatestTest] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLatestTest();
  }, []);

  const fetchLatestTest = async () => {
    try {
      setLoading(true);
      const response = await therapyService.getUserHistory();

      let tests = [];
      if (Array.isArray(response)) {
        tests = response;
      } else if (response?.data) {
        if (Array.isArray(response.data)) {
          tests = response.data;
        } else if (response.data?.results) {
          tests = response.data.results;
        }
      }

      const completedTests = tests.filter((test) => test.is_completed);
      if (completedTests.length > 0) {
        const sortedTests = completedTests.sort((a, b) => {
          const dateA = new Date(a.completed_at || a.started_at);
          const dateB = new Date(b.completed_at || b.started_at);
          return dateB - dateA;
        });
        setLatestTest(sortedTests[0]);
      }
    } catch (error) {
      console.error("خطا در دریافت آزمون:", error);
    } finally {
      setLoading(false);
    }
  };

  // اصلاح تابع getScoreColor با محدوده‌های جدید
  const getScoreColor = (score) => {
    if (score <= 21)
      return {
        bg: "linear-gradient(135deg, #43A047 0%, #66BB6A 100%)",
        color: "#43A047",
        label: "خستگی خفیف",
        severity: "low",
      };
    if (score <= 50)
      return {
        bg: "linear-gradient(135deg, #FFA726 0%, #FFB74D 100%)",
        color: "#FFA726",
        label: "خستگی متوسط",
        severity: "medium",
      };
    if (score <= 75)
      return {
        bg: "linear-gradient(135deg, #FF6B6B 0%, #FF8787 100%)",
        color: "#FF6B6B",
        label: "خستگی شدید",
        severity: "high",
      };
    return {
      bg: "linear-gradient(135deg, #d32f2f 0%, #FF5252 100%)",
      color: "#d32f2f",
      label: "خستگی بسیار شدید",
      severity: "very-high",
    };
  };

  const formatDate = (dateString) => {
    if (!dateString) return { persianDate: "", daysAgo: "" };

    const testDate = new Date(dateString);
    const now = new Date();
    const diffTime = now - testDate;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    const persianDate = testDate.toLocaleDateString("fa-IR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    let daysAgo;
    if (diffDays === 0) {
      daysAgo = "امروز";
    } else if (diffDays === 1) {
      daysAgo = "دیروز";
    } else if (diffDays < 7) {
      daysAgo = `${diffDays} روز پیش`;
    } else if (diffDays < 30) {
      const weeks = Math.floor(diffDays / 7);
      daysAgo = weeks === 1 ? "یک هفته پیش" : `${weeks} هفته پیش`;
    } else if (diffDays < 365) {
      const months = Math.floor(diffDays / 30);
      daysAgo = months === 1 ? "یک ماه پیش" : `${months} ماه پیش`;
    } else {
      const years = Math.floor(diffDays / 365);
      daysAgo = years === 1 ? "یک سال پیش" : `${years} سال پیش`;
    }

    return { persianDate, daysAgo };
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case "شناختی":
        return "🧠";
      case "جسمی":
        return "💪";
      case "روانی-اجتماعی":
        return "👥";
      default:
        return "";
    }
  };

  if (loading) {
    return (
      <Card
        sx={{
          height: { xs: "auto", md: 420 },
          borderRadius: 3,
          overflow: "hidden",
          boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <CircularProgress size={40} />
      </Card>
    );
  }

  if (!latestTest) {
    return (
      <Card
        sx={{
          height: { xs: "auto", md: 420 },
          borderRadius: 3,
          overflow: "hidden",
          boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
        }}
      >
        <Box
          sx={{
            background: MS_GRADIENTS.hero,
            color: "white",
            p: 2,
          }}
        >
          <Typography variant="h6" fontWeight="600">
            آزمون خستگی
          </Typography>
        </Box>
        <Box
          sx={{
            p: 3,
            height: "calc(100% - 68px)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            textAlign: "center",
          }}
        >
          <Assessment sx={{ fontSize: 60, color: "#e0e0e0", mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            هنوز آزمونی انجام نداده‌اید
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            برای ارزیابی سطح خستگی خود، اولین آزمون را شروع کنید
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate("/therapy")}
            sx={{
              background: MS_GRADIENTS.hero,
              px: 4,
              py: 1.5,
              borderRadius: 2,
            }}
          >
            شروع آزمون
          </Button>
        </Box>
      </Card>
    );
  }

  const scoreInfo = getScoreColor(latestTest.total_score);
  const dateInfo = formatDate(latestTest.completed_at || latestTest.started_at);

  return (
    <Card
      sx={{
        height: { xs: "auto", md: 420 },
        borderRadius: 3,
        overflow: "hidden",
        boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Header کارت - کوچکتر */}
      <Box
        sx={{
          background: MS_GRADIENTS.hero,
          color: "white",
          p: 2,
          pb: 1.5,
        }}
      >
        <Typography variant="subtitle1" fontWeight="600">
          آخرین آزمون خستگی
        </Typography>
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.3 }}>
          <CalendarToday sx={{ fontSize: 12, opacity: 0.9 }} />
          <Typography
            variant="caption"
            sx={{ opacity: 0.9, fontSize: "0.7rem" }}
          >
            {dateInfo.daysAgo} • {dateInfo.persianDate}
          </Typography>
        </Box>
      </Box>

      <Box sx={{ p: 2, flex: 1, display: "flex", flexDirection: "column" }}>
        {/* نمایش امتیاز کل - کوچکتر */}
        <Box
          sx={{
            background: scoreInfo.bg,
            borderRadius: 2.5,
            p: 2,
            py: 1.5,
            mb: 2,
            textAlign: "center",
            position: "relative",
          }}
        >
          <Typography
            variant="h3"
            fontWeight="bold"
            color="white"
            sx={{ fontSize: "2.5rem" }}
          >
            {latestTest.total_score}
          </Typography>
          <Typography
            variant="body2"
            color="white"
            sx={{ opacity: 0.95, fontSize: "0.85rem" }}
          >
            از 84 امتیاز
          </Typography>
          <Chip
            label={scoreInfo.label}
            size="small"
            sx={{
              mt: 0.5,
              height: 22,
              backgroundColor: "rgba(255,255,255,0.9)",
              color: scoreInfo.color,
              fontWeight: "bold",
              fontSize: "0.75rem",
            }}
          />
        </Box>

        {/* امتیازات دسته‌بندی - فشرده‌تر */}

        {latestTest.category_scores && (
          <Box sx={{ flex: 1, mb: 1.5 }}>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontSize: "0.75rem", mb: 0.5, display: "block" }}
            >
              امتیازات بخش‌ها:
            </Typography>
            <Stack spacing={1}>
              {Object.entries(latestTest.category_scores).map(
                ([category, score]) => {
                  // استفاده از "روانی و اجتماعی" برای نمایش بهتر
                  const displayCategory =
                    category === "روانی-اجتماعی" ? "روانی و اجتماعی" : category;

                  // تعیین حداکثر امتیاز هر دسته
                  const getMaxScore = (cat) => {
                    switch (cat) {
                      case "شناختی":
                        return 40;
                      case "جسمی":
                        return 36;
                      case "روانی-اجتماعی":
                        return 8;
                      default:
                        return 21;
                    }
                  };

                  const maxScore = getMaxScore(category);
                  const percentage = (score / maxScore) * 100;

                  return (
                    <Box key={category}>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          mb: 0.3,
                        }}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 0.5,
                          }}
                        >
                          <Typography sx={{ fontSize: "0.9rem" }}>
                            {getCategoryIcon(category)}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{
                              fontSize: "0.8rem",
                              textAlign: "left", // چپ‌چین کردن
                              direction: "ltr", // جهت چپ به راست
                            }}
                          >
                            {displayCategory}
                          </Typography>
                        </Box>
                        <Typography
                          variant="caption"
                          fontWeight="600"
                          sx={{ fontSize: "0.8rem" }}
                        >
                          {score}/{maxScore}
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={percentage}
                        sx={{
                          height: 5,
                          borderRadius: 2.5,
                          backgroundColor: "#f0f0f0",
                          "& .MuiLinearProgress-bar": {
                            borderRadius: 2.5,
                            background:
                              category === "شناختی"
                                ? "linear-gradient(90deg, #667eea, #764ba2)"
                                : category === "جسمی"
                                ? "linear-gradient(90deg, #FF6B6B, #FF8787)"
                                : "linear-gradient(90deg, #FFA726, #FFB74D)",
                          },
                        }}
                      />
                    </Box>
                  );
                }
              )}
            </Stack>
          </Box>
        )}

        {/* دکمه‌های عملیات - کوچکتر */}
        <Box
          sx={{
            display: "flex",
            gap: 1,
            mt: "auto",
          }}
        >
          <Button
            variant="contained"
            fullWidth
            size="small"
            onClick={() => navigate("/therapy")}
            startIcon={<TrendingUp sx={{ fontSize: 16 }} />}
            sx={{
              background: MS_GRADIENTS.hero,
              borderRadius: 1.5,
              py: 0.75,
              fontSize: "0.8rem",
              textTransform: "none",
            }}
          >
            آزمون جدید
          </Button>
          <Button
            variant="outlined"
            fullWidth
            size="small"
            onClick={() => navigate("/therapy/history")}
            sx={{
              borderColor: "#667eea",
              color: "#667eea",
              borderRadius: 1.5,
              py: 0.75,
              fontSize: "0.8rem",
              textTransform: "none",
              "&:hover": {
                borderColor: "#667eea",
                backgroundColor: "rgba(102, 126, 234, 0.04)",
              },
            }}
          >
            تاریخچه
          </Button>
        </Box>
      </Box>
    </Card>
  );
};

export default TestResultCard;
