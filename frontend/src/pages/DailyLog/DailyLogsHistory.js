// components/DailyLogsHistory.jsx
import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  LinearProgress,
  Grid,
  Paper,
  Divider,
  CircularProgress,
  Alert,
  Button,
  Tabs,
  Tab,
  IconButton,
} from "@mui/material";
import {
  ArrowBack,
  TrendingUp,
  NightsStay,
  LocalFireDepartment,
  Warning,
  Assessment,
  CalendarToday,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import api from "../../Services/api";
import { MS_COLORS } from "../../utils/Constant";
import { format } from "date-fns-jalali";

export default function DailyLogsHistory() {
  const navigate = useNavigate();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tabValue, setTabValue] = useState(0);
  const [stats, setStats] = useState({
    avgActivity: 0,
    avgFatigue: 0,
    avgSleep: 0,
    totalLogs: 0,
    seizureDays: 0,
  });

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const patientId = localStorage.getItem("patient_id");
      if (!patientId) {
        setError("شناسه بیمار یافت نشد");
        return;
      }

      const response = await api.get(`/daily_logs/?patient=${patientId}`);
      const logsData = response.data.results || response.data;

      const sortedLogs = logsData.sort(
        (a, b) => new Date(b.log_date) - new Date(a.log_date)
      );

      setLogs(sortedLogs);
      calculateStats(sortedLogs);
    } catch (err) {
      console.error("خطا در دریافت گزارش‌ها:", err);
      setError("خطا در دریافت اطلاعات");
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (logsData) => {
    if (logsData.length === 0) return;

    const totalActivity = logsData.reduce(
      (sum, log) => sum + log.activity_level_score,
      0
    );
    const totalFatigue = logsData.reduce(
      (sum, log) => sum + log.fatigue_level,
      0
    );
    const totalSleep = logsData.reduce(
      (sum, log) => sum + log.sleep_quality,
      0
    );
    const seizureCount = logsData.filter((log) => log.had_seizure).length;

    setStats({
      avgActivity: (totalActivity / logsData.length).toFixed(1),
      avgFatigue: (totalFatigue / logsData.length).toFixed(1),
      avgSleep: (totalSleep / logsData.length).toFixed(1),
      totalLogs: logsData.length,
      seizureDays: seizureCount,
    });
  };

  const getMoodEmoji = (mood) => {
    const moods = {
      very_good: { emoji: "😄", label: "عالی", color: "#4CAF50" },
      good: { emoji: "😊", label: "خوب", color: "#8BC34A" },
      medium: { emoji: "😐", label: "متوسط", color: "#FFC107" },
      bad: { emoji: "😕", label: "بد", color: "#FF9800" },
      very_bad: { emoji: "😞", label: "خیلی بد", color: "#F44336" },
    };
    return moods[mood] || { emoji: "🤔", label: "نامشخص", color: "#999" };
  };

  const getProgressColor = (value, type) => {
    if (type === "activity" || type === "sleep") {
      if (value >= 7) return "#4CAF50";
      if (value >= 4) return "#FFC107";
      return "#F44336";
    }
    if (type === "fatigue") {
      if (value <= 3) return "#4CAF50";
      if (value <= 6) return "#FFC107";
      return "#F44336";
    }
  };

  const formatPersianDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return format(date, "dd MMMM");
    } catch {
      return dateString;
    }
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
        }}
      >
        <CircularProgress sx={{ color: MS_COLORS.primary }} />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">{error}</Alert>
        <Button onClick={() => navigate(-1)} sx={{ mt: 2 }}>
          بازگشت
        </Button>
      </Box>
    );
  }

  const filteredLogs = logs.filter((log) => {
    if (tabValue === 0) return true;
    const logDate = new Date(log.log_date);
    const now = new Date();
    const daysDiff = (now - logDate) / (1000 * 60 * 60 * 24);
    if (tabValue === 1) return daysDiff <= 7;
    if (tabValue === 2) return daysDiff <= 30;
    return false;
  });

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: "#f5f5f5",
        pb: 3,
      }}
    >
      {/* Header */}
      <Box
        sx={{
          bgcolor: "white",
          boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
          position: "sticky",
          top: 0,
          zIndex: 10,
          mb: 2,
        }}
      >
        <Box
          sx={{
            maxWidth: 1200,
            mx: "auto",
            p: 1.5,
            display: "flex",
            alignItems: "center",
            gap: 1,
          }}
        >
          <IconButton onClick={() => navigate(-1)} size="small">
            <ArrowBack />
          </IconButton>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 600,
              color: MS_COLORS.primary,
              flex: 1,
              fontSize: { xs: "1rem", sm: "1.25rem" },
            }}
          >
            تاریخچه گزارش‌های من
          </Typography>
          <Chip
            label={`${stats.totalLogs} گزارش`}
            size="small"
            sx={{
              bgcolor: MS_COLORS.primary,
              color: "white",
              fontSize: "0.75rem",
              height: 24,
            }}
          />
        </Box>
      </Box>

      <Box sx={{ maxWidth: 1200, mx: "auto", px: { xs: 1.5, md: 3 } }}>
        {/* آمار کلی - کوچکتر و فشرده‌تر */}
        {/* آمار کلی - 2x2 در موبایل، 4 در یک ردیف در دسکتاپ */}
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            gap: 2,
            mb: 3,
          }}
        >
          {/* کارت فعالیت */}
          <Box
            sx={{
              width: "calc(50% - 8px)",
              "@media (min-width: 900px)": {
                width: "calc(25% - 12px)",
              },
            }}
          >
            <Card
              sx={{
                borderRadius: 3,
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                color: "white",
                position: "relative",
                overflow: "hidden",
                boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
                transition: "all 0.3s",
                height: "100%",
                "&:hover": {
                  transform: "scale(1.03)",
                  boxShadow: "0 6px 20px rgba(0,0,0,0.15)",
                },
              }}
            >
              <CardContent
                sx={{
                  position: "relative",
                  zIndex: 2,
                  py: 2.5,
                  px: 2,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  minHeight: 100,
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    mb: 0.5,
                  }}
                >
                  <Typography sx={{ fontSize: "1.8rem", fontWeight: "bold" }}>
                    {stats.avgActivity}
                  </Typography>
                  <TrendingUp sx={{ fontSize: 24, opacity: 0.9 }} />
                </Box>
                <Typography sx={{ opacity: 0.9, fontSize: "0.8rem" }}>
                  میانگین فعالیت
                </Typography>
              </CardContent>
              <TrendingUp
                sx={{
                  position: "absolute",
                  right: -10,
                  bottom: -10,
                  fontSize: 70,
                  opacity: 0.1,
                  transform: "rotate(-15deg)",
                }}
              />
            </Card>
          </Box>

          {/* کارت خستگی */}
          <Box
            sx={{
              width: "calc(50% - 8px)",
              "@media (min-width: 900px)": {
                width: "calc(25% - 12px)",
              },
            }}
          >
            <Card
              sx={{
                borderRadius: 3,
                background: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
                color: "white",
                position: "relative",
                overflow: "hidden",
                boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
                transition: "all 0.3s",
                height: "100%",
                "&:hover": {
                  transform: "scale(1.03)",
                  boxShadow: "0 6px 20px rgba(0,0,0,0.15)",
                },
              }}
            >
              <CardContent
                sx={{
                  position: "relative",
                  zIndex: 2,
                  py: 2.5,
                  px: 2,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  minHeight: 100,
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    mb: 0.5,
                  }}
                >
                  <Typography sx={{ fontSize: "1.8rem", fontWeight: "bold" }}>
                    {stats.avgFatigue}
                  </Typography>
                  <LocalFireDepartment sx={{ fontSize: 24, opacity: 0.9 }} />
                </Box>
                <Typography sx={{ opacity: 0.9, fontSize: "0.8rem" }}>
                  میانگین خستگی
                </Typography>
              </CardContent>
              <LocalFireDepartment
                sx={{
                  position: "absolute",
                  right: -10,
                  bottom: -10,
                  fontSize: 70,
                  opacity: 0.1,
                  transform: "rotate(-15deg)",
                }}
              />
            </Card>
          </Box>

          {/* کارت خواب */}
          <Box
            sx={{
              width: "calc(50% - 8px)",
              "@media (min-width: 900px)": {
                width: "calc(25% - 12px)",
              },
            }}
          >
            <Card
              sx={{
                borderRadius: 3,
                background: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
                color: "white",
                position: "relative",
                overflow: "hidden",
                boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
                transition: "all 0.3s",
                height: "100%",
                "&:hover": {
                  transform: "scale(1.03)",
                  boxShadow: "0 6px 20px rgba(0,0,0,0.15)",
                },
              }}
            >
              <CardContent
                sx={{
                  position: "relative",
                  zIndex: 2,
                  py: 2.5,
                  px: 2,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  minHeight: 100,
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    mb: 0.5,
                  }}
                >
                  <Typography sx={{ fontSize: "1.8rem", fontWeight: "bold" }}>
                    {stats.avgSleep}
                  </Typography>
                  <NightsStay sx={{ fontSize: 24, opacity: 0.9 }} />
                </Box>
                <Typography sx={{ opacity: 0.9, fontSize: "0.8rem" }}>
                  میانگین خواب
                </Typography>
              </CardContent>
              <NightsStay
                sx={{
                  position: "absolute",
                  right: -10,
                  bottom: -10,
                  fontSize: 70,
                  opacity: 0.1,
                  transform: "rotate(-15deg)",
                }}
              />
            </Card>
          </Box>

          {/* کارت تشنج */}
          <Box
            sx={{
              width: "calc(50% - 8px)",
              "@media (min-width: 900px)": {
                width: "calc(25% - 12px)",
              },
            }}
          >
            <Card
              sx={{
                borderRadius: 3,
                background: "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
                color: "white",
                position: "relative",
                overflow: "hidden",
                boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
                transition: "all 0.3s",
                height: "100%",
                "&:hover": {
                  transform: "scale(1.03)",
                  boxShadow: "0 6px 20px rgba(0,0,0,0.15)",
                },
              }}
            >
              <CardContent
                sx={{
                  position: "relative",
                  zIndex: 2,
                  py: 2.5,
                  px: 2,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  minHeight: 100,
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    mb: 0.5,
                  }}
                >
                  <Typography sx={{ fontSize: "1.8rem", fontWeight: "bold" }}>
                    {stats.seizureDays}
                  </Typography>
                  <Warning sx={{ fontSize: 24, opacity: 0.9 }} />
                </Box>
                <Typography sx={{ opacity: 0.9, fontSize: "0.8rem" }}>
                  روزهای تشنج
                </Typography>
              </CardContent>
              <Warning
                sx={{
                  position: "absolute",
                  right: -10,
                  bottom: -10,
                  fontSize: 70,
                  opacity: 0.1,
                  transform: "rotate(-15deg)",
                }}
              />
            </Card>
          </Box>
        </Box>

        {/* Tabs - کوچکتر */}
        <Paper sx={{ mb: 2, borderRadius: 1.5 }}>
          <Tabs
            value={tabValue}
            onChange={(e, val) => setTabValue(val)}
            variant="fullWidth"
            sx={{
              minHeight: 40,
              "& .MuiTab-root": {
                textTransform: "none",
                fontWeight: 500,
                minHeight: 40,
                fontSize: "0.85rem",
                py: 1,
              },
            }}
          >
            <Tab label="همه گزارش‌ها" />
            <Tab label="هفته اخیر" />
            <Tab label="ماه اخیر" />
          </Tabs>
        </Paper>

        {/* لیست گزارش‌ها - Responsive Grid */}
        {filteredLogs.length === 0 ? (
          <Card sx={{ borderRadius: 2, textAlign: "center", py: 4 }}>
            <Assessment sx={{ fontSize: 50, color: "#ddd", mb: 1.5 }} />
            <Typography color="textSecondary" sx={{ fontSize: "0.9rem" }}>
              {tabValue === 0
                ? "هنوز گزارشی ثبت نکرده‌اید"
                : `گزارشی در ${tabValue === 1 ? "هفته" : "ماه"} اخیر ثبت نشده`}
            </Typography>
            <Button
              variant="contained"
              size="small"
              onClick={() => navigate("/daily-log")}
              sx={{
                mt: 2,
                bgcolor: MS_COLORS.primary,
                textTransform: "none",
                fontSize: "0.85rem",
              }}
            >
              ثبت گزارش جدید
            </Button>
          </Card>
        ) : (
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: 2,
              justifyContent: "flex-start",
            }}
          >
            {filteredLogs.map((log) => (
              <Box
                key={log.id}
                sx={{
                  // موبایل: تمام عرض
                  width: "100%",
                  // تبلت: 2 در ردیف (با در نظر گرفتن gap)
                  "@media (min-width: 600px)": {
                    width: "calc(50% - 8px)",
                  },
                  // دسکتاپ: 3 در ردیف
                  "@media (min-width: 900px)": {
                    width: "calc(33.333% - 11px)",
                  },
                }}
              >
                <Card
                  sx={{
                    borderRadius: 2,
                    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                    height: "100%",
                    transition: "transform 0.2s, box-shadow 0.2s",
                    "&:hover": {
                      transform: "translateY(-2px)",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                    },
                  }}
                >
                  <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
                    {/* Header */}
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        mb: 1.5,
                        pb: 1,
                        borderBottom: "1px solid #f0f0f0",
                      }}
                    >
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                      >
                        <CalendarToday sx={{ fontSize: 14, color: "#999" }} />
                        <Typography
                          sx={{
                            fontSize: "0.8rem",
                            color: "#666",
                            fontWeight: 500,
                          }}
                        >
                          {formatPersianDate(log.log_date)}
                        </Typography>
                      </Box>
                      <Box sx={{ fontSize: "1.2rem" }}>
                        {getMoodEmoji(log.mood).emoji}
                      </Box>
                    </Box>

                    {/* Progress Bars */}
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 1.25,
                      }}
                    >
                      {/* سطح فعالیت */}
                      <Box>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            mb: 0.5,
                          }}
                        >
                          <Typography
                            sx={{ fontSize: "0.75rem", color: "#666" }}
                          >
                            سطح فعالیت
                          </Typography>
                          <Typography
                            sx={{
                              fontSize: "0.75rem",
                              fontWeight: 700,
                              color: getProgressColor(
                                log.activity_level_score,
                                "activity"
                              ),
                            }}
                          >
                            {log.activity_level_score}/10
                          </Typography>
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={log.activity_level_score * 10}
                          sx={{
                            height: 8,
                            borderRadius: 4,
                            backgroundColor: "#f0f0f0",
                            "& .MuiLinearProgress-bar": {
                              borderRadius: 4,
                              backgroundColor: getProgressColor(
                                log.activity_level_score,
                                "activity"
                              ),
                            },
                          }}
                        />
                      </Box>

                      {/* خستگی */}
                      <Box>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            mb: 0.5,
                          }}
                        >
                          <Typography
                            sx={{ fontSize: "0.75rem", color: "#666" }}
                          >
                            خستگی
                          </Typography>
                          <Typography
                            sx={{
                              fontSize: "0.75rem",
                              fontWeight: 700,
                              color: getProgressColor(
                                log.fatigue_level,
                                "fatigue"
                              ),
                            }}
                          >
                            {log.fatigue_level}/10
                          </Typography>
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={log.fatigue_level * 10}
                          sx={{
                            height: 8,
                            borderRadius: 4,
                            backgroundColor: "#f0f0f0",
                            "& .MuiLinearProgress-bar": {
                              borderRadius: 4,
                              backgroundColor: getProgressColor(
                                log.fatigue_level,
                                "fatigue"
                              ),
                            },
                          }}
                        />
                      </Box>

                      {/* کیفیت خواب */}
                      <Box>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            mb: 0.5,
                          }}
                        >
                          <Typography
                            sx={{ fontSize: "0.75rem", color: "#666" }}
                          >
                            کیفیت خواب
                          </Typography>
                          <Typography
                            sx={{
                              fontSize: "0.75rem",
                              fontWeight: 700,
                              color: getProgressColor(
                                log.sleep_quality,
                                "sleep"
                              ),
                            }}
                          >
                            {log.sleep_quality}/10
                          </Typography>
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={log.sleep_quality * 10}
                          sx={{
                            height: 8,
                            borderRadius: 4,
                            backgroundColor: "#f0f0f0",
                            "& .MuiLinearProgress-bar": {
                              borderRadius: 4,
                              backgroundColor: getProgressColor(
                                log.sleep_quality,
                                "sleep"
                              ),
                            },
                          }}
                        />
                      </Box>
                    </Box>

                    {/* Seizure info */}
                    {log.had_seizure && (
                      <Chip
                        icon={<Warning sx={{ fontSize: 14 }} />}
                        label={`تشنج - مدت ${log.seizure_duration || "نامشخص"}`}
                        size="small"
                        color="error"
                        variant="outlined"
                        sx={{
                          mt: 1.5,
                          fontSize: "0.7rem",
                          height: 24,
                          borderRadius: 2,
                        }}
                      />
                    )}

                    {/* Note */}
                    {log.activity_note && (
                      <Box
                        sx={{
                          mt: 1.5,
                          p: 1,
                          backgroundColor: "#f8f9fa",
                          borderRadius: 1.5,
                          borderRight: "3px solid",
                          borderColor: MS_COLORS.primary,
                        }}
                      >
                        <Typography
                          sx={{
                            color: "#555",
                            fontSize: "0.75rem",
                            lineHeight: 1.5,
                          }}
                        >
                          💬 {log.activity_note}
                        </Typography>
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Box>
            ))}
          </Box>
        )}
      </Box>
    </Box>
  );
}
