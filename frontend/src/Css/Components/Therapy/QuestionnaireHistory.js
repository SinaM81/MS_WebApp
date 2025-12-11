import React, { useState, useEffect } from "react";
import {
  Container,
  Typography,
  Box,
  Card,
  Grid,
  CircularProgress,
  Alert,
  LinearProgress,
  Chip,
  IconButton,
  Collapse,
  Divider,
  Stack,
  Paper,
  useTheme,
  useMediaQuery,
  Fade,
  Grow,
} from "@mui/material";
import {
  Psychology as PsychologyIcon,
  DirectionsRun as PhysicalIcon,
  Groups as SocialIcon,
  TrendingUp,
  TrendingDown,
  Remove as NeutralIcon,
  CalendarToday,
  Assessment,
  ExpandMore,
  ExpandLess,
  Timer,
  EmojiEvents,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import therapyService from "../../../Services/therapyservices";
import { MS_COLORS, MS_GRADIENTS } from "../../../utils/Constant";

const QuestionnaireHistory = () => {
  const [responses, setResponses] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedCard, setExpandedCard] = useState(null);
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [historyResponse, statsResponse] = await Promise.all([
        therapyService.getUserHistory(),
        therapyService.getUserStatistics(),
      ]);

      const historyData = Array.isArray(historyResponse.data)
        ? historyResponse.data
        : historyResponse.data?.results || [];

      setResponses(historyData);
      setStatistics(statsResponse.data);
    } catch (err) {
      console.error("Error fetching data:", err);
      setError("خطا در دریافت اطلاعات. لطفا دوباره تلاش کنید.");
    } finally {
      setLoading(false);
    }
  };

  const getScoreInterpretation = (score) => {
    if (score <= 21) return { label: "خفیف", color: "#4caf50", emoji: "😊" };
    if (score <= 50) return { label: "متوسط", color: "#ff9800", emoji: "😐" };
    if (score <= 75) return { label: "شدید", color: "#f44336", emoji: "😟" };
    return { label: "بسیار شدید", color: "#d32f2f", emoji: "😰" };
  };

  const getCategoryIcon = (category) => {
    const icons = {
      شناختی: <PsychologyIcon sx={{ fontSize: 18 }} />,
      جسمی: <PhysicalIcon sx={{ fontSize: 18 }} />,
      "روانی-اجتماعی": <SocialIcon sx={{ fontSize: 18 }} />,
    };
    return icons[category] || null;
  };

  const getCategoryMaxScore = (category) => {
    const maxScores = {
      شناختی: 40,
      جسمی: 36,
      "روانی-اجتماعی": 8,
    };
    return maxScores[category] || 0;
  };

  const getCategoryScore = (categoryScores, category) => {
    if (!categoryScores) return 0;
    const score = categoryScores[category];
    if (typeof score === "object" && score !== null) {
      return score.total || 0;
    }
    return score || 0;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const jalaliDate = new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "numeric",
      day: "numeric",
    }).format(date);

    const time = new Intl.DateTimeFormat("fa-IR", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);

    return { date: jalaliDate, time };
  };

  const handleToggleExpand = (id) => {
    setExpandedCard(expandedCard === id ? null : id);
  };

  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="80vh"
      >
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Container maxWidth="sm" sx={{ mt: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  const getTrend = () => {
    if (responses.length < 2) return null;
    const current = responses[0]?.total_score || 0;
    const previous = responses[1]?.total_score || 0;
    const diff = current - previous;

    if (diff > 0) {
      return {
        icon: <TrendingUp fontSize="small" />,
        value: diff,
        color: "#f44336",
      };
    } else if (diff < 0) {
      return {
        icon: <TrendingDown fontSize="small" />,
        value: Math.abs(diff),
        color: "#4caf50",
      };
    }
    return {
      icon: <NeutralIcon fontSize="small" />,
      value: 0,
      color: "#9e9e9e",
    };
  };

  const trend = getTrend();

  return (
    <Container maxWidth="md" sx={{ py: 4, px: isMobile ? 1 : 2 }}>
      {/* Header */}
      <Fade in timeout={500}>
        <Box sx={{ textAlign: "center", mb: 3 }}>
          <Typography
            variant={isMobile ? "h5" : "h4"}
            sx={{
              fontWeight: 700,
              background: MS_GRADIENTS.mental,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              mb: 1,
            }}
          >
            نتایج آزمون‌های شما
          </Typography>
          <Typography variant="body2" color="text.secondary">
            تاریخچه و نتایج پرسشنامه‌های تکمیل شده
          </Typography>
        </Box>
      </Fade>

      {/* Statistics Cards */}
      {statistics && (
        <Grow in timeout={700}>
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={4}>
              <Paper
                elevation={0}
                sx={{
                  p: isMobile ? 1.5 : 2,
                  textAlign: "center",
                  background: MS_GRADIENTS.physical,
                  color: "white",
                  borderRadius: 2,
                }}
              >
                <EmojiEvents
                  sx={{ fontSize: isMobile ? 24 : 32, mb: 0.5, opacity: 0.9 }}
                />
                <Typography variant={isMobile ? "h6" : "h5"} fontWeight="bold">
                  {statistics.completed || 1}
                </Typography>
                <Typography variant="caption" sx={{ opacity: 0.9 }}>
                  آزمون تکمیل شده
                </Typography>
              </Paper>
            </Grid>

            <Grid item xs={4}>
              <Paper
                elevation={0}
                sx={{
                  p: isMobile ? 1.5 : 2,
                  textAlign: "center",
                  bgcolor: "grey.100",
                  borderRadius: 2,
                }}
              >
                <Assessment
                  sx={{
                    fontSize: isMobile ? 24 : 32,
                    mb: 0.5,
                    color: "primary.main",
                  }}
                />
                <Typography variant={isMobile ? "h6" : "h5"} fontWeight="bold">
                  {Math.round(
                    statistics.avg_score || responses[0]?.total_score || 0
                  )}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  میانگین امتیاز
                </Typography>
              </Paper>
            </Grid>

            <Grid item xs={4}>
              <Paper
                elevation={0}
                sx={{
                  p: isMobile ? 1.5 : 2,
                  textAlign: "center",
                  bgcolor: "grey.100",
                  borderRadius: 2,
                }}
              >
                <Timer
                  sx={{
                    fontSize: isMobile ? 24 : 32,
                    mb: 0.5,
                    color: "warning.main",
                  }}
                />
                <Typography variant={isMobile ? "h6" : "h5"} fontWeight="bold">
                  {
                    getScoreInterpretation(
                      statistics.avg_score || responses[0]?.total_score || 0
                    ).label
                  }
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  وضعیت کلی
                </Typography>
              </Paper>
            </Grid>
          </Grid>
        </Grow>
      )}

      {/* Results List */}
      {responses.length > 0 ? (
        <Stack spacing={2}>
          {responses.map((response, index) => {
            const interpretation = getScoreInterpretation(response.total_score);
            const { date, time } = formatDate(response.completed_at);
            const isExpanded = expandedCard === response.id;
            const isLatest = index === 0;

            return (
              <Grow in timeout={900 + index * 100} key={response.id}>
                <Card
                  sx={{
                    overflow: "hidden",
                    borderRadius: 2,
                    border: isLatest ? "2px solid" : "1px solid",
                    borderColor: isLatest ? MS_COLORS.primary : "divider",
                    position: "relative",
                  }}
                >
                  {/* Latest Badge */}
                  {isLatest && (
                    <Box
                      sx={{
                        position: "absolute",
                        top: 0,
                        right: 0,
                        background: MS_GRADIENTS.mental,
                        color: "white",
                        px: 2,
                        py: 0.5,
                        borderBottomLeftRadius: 8,
                        zIndex: 1,
                      }}
                    >
                      <Typography variant="caption" fontWeight="bold">
                        جدیدترین
                      </Typography>
                    </Box>
                  )}

                  <Box sx={{ p: isMobile ? 2 : 2.5 }}>
                    {/* Header Row */}
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        mb: 2,
                      }}
                    >
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <CalendarToday
                          sx={{ fontSize: 16, color: "text.secondary" }}
                        />
                        <Box>
                          <Typography variant="body2" fontWeight={500}>
                            {date}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            ساعت {time}
                          </Typography>
                        </Box>
                      </Box>

                      {isLatest && trend && (
                        <Chip
                          size="small"
                          icon={trend.icon}
                          label={`${trend.value} ${
                            trend.value > 0 ? "افزایش" : "کاهش"
                          }`}
                          sx={{
                            bgcolor: `${trend.color}15`,
                            color: trend.color,
                            fontWeight: 500,
                          }}
                        />
                      )}
                    </Box>

                    {/* Score Display */}
                    <Box
                      sx={{
                        textAlign: "center",
                        py: 2,
                        px: 1,
                        borderRadius: 2,
                        background: `linear-gradient(135deg, ${interpretation.color}15 0%, ${interpretation.color}05 100%)`,
                        border: `1px solid ${interpretation.color}30`,
                        mb: 2,
                      }}
                    >
                      <Typography
                        variant="h3"
                        sx={{
                          fontWeight: 700,
                          color: interpretation.color,
                          mb: 0.5,
                        }}
                      >
                        {response.total_score}
                        <Typography
                          component="span"
                          variant="body2"
                          color="text.secondary"
                          sx={{ ml: 1 }}
                        >
                          از 84
                        </Typography>
                      </Typography>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 1,
                        }}
                      >
                        <Typography variant={isMobile ? "h6" : "h5"}>
                          {interpretation.emoji}
                        </Typography>
                        <Typography
                          variant="body1"
                          fontWeight={500}
                          color={interpretation.color}
                        >
                          خستگی {interpretation.label}
                        </Typography>
                      </Box>
                    </Box>

                    {/* Categories Preview */}
                    <Box sx={{ mb: 1 }}>
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          mb: 1,
                        }}
                      >
                        <Typography
                          variant="body2"
                          fontWeight={500}
                          color="text.secondary"
                        >
                          امتیازات بخش‌ها:
                        </Typography>
                        <IconButton
                          size="small"
                          onClick={() => handleToggleExpand(response.id)}
                          sx={{ ml: 1 }}
                        >
                          {isExpanded ? <ExpandLess /> : <ExpandMore />}
                        </IconButton>
                      </Box>

                      {/* Category Chips */}
                      <Box
                        sx={{
                          display: "flex",
                          gap: 1,
                          flexWrap: "wrap",
                          justifyContent: "center",
                        }}
                      >
                        {response.category_scores &&
                          Object.entries(response.category_scores).map(
                            ([category]) => {
                              const score = getCategoryScore(
                                response.category_scores,
                                category
                              );
                              const maxScore = getCategoryMaxScore(category);
                              const percentage = (score / maxScore) * 100;

                              return (
                                <Chip
                                  key={category}
                                  icon={getCategoryIcon(category)}
                                  label={`${category}: ${score} از ${maxScore}`}
                                  size="small"
                                  sx={{
                                    bgcolor:
                                      percentage < 40
                                        ? "#4caf5015"
                                        : percentage < 70
                                        ? "#ff980015"
                                        : "#f4433615",
                                    borderColor:
                                      percentage < 40
                                        ? "#4caf50"
                                        : percentage < 70
                                        ? "#ff9800"
                                        : "#f44336",
                                    border: "1px solid",
                                    fontWeight: 500,
                                  }}
                                />
                              );
                            }
                          )}
                      </Box>
                    </Box>

                    {/* Expanded Details */}
                    <Collapse in={isExpanded}>
                      <Divider sx={{ my: 1.5 }} />
                      <Grid container spacing={isMobile ? 1 : 2}>
                        {response.category_scores &&
                          Object.entries(response.category_scores).map(
                            ([category]) => {
                              const score = getCategoryScore(
                                response.category_scores,
                                category
                              );
                              const maxScore = getCategoryMaxScore(category);
                              const percentage = (score / maxScore) * 100;

                              return (
                                <Grid item xs={12} sm={4} key={category}>
                                  <Box sx={{ textAlign: "center", mb: 1 }}>
                                    <Box
                                      display="flex"
                                      alignItems="center"
                                      justifyContent="center"
                                      gap={0.5}
                                      mb={0.5}
                                    >
                                      {getCategoryIcon(category)}
                                      <Typography
                                        variant="body2"
                                        fontWeight={600}
                                      >
                                        {category}
                                      </Typography>
                                    </Box>
                                    <LinearProgress
                                      variant="determinate"
                                      value={percentage}
                                      sx={{
                                        height: 6,
                                        borderRadius: 5,
                                        "& .MuiLinearProgress-bar": {
                                          backgroundColor:
                                            percentage < 40
                                              ? "#4caf50"
                                              : percentage < 70
                                              ? "#ff9800"
                                              : "#f44336",
                                        },
                                      }}
                                    />
                                    <Typography
                                      variant="caption"
                                      color="text.secondary"
                                    >
                                      {score} از {maxScore} (
                                      {Math.round(percentage)}%)
                                    </Typography>
                                  </Box>
                                </Grid>
                              );
                            }
                          )}
                      </Grid>
                    </Collapse>

                    {/* Footer – لینک جزئیات */}
                    <Box sx={{ textAlign: "center", mt: isExpanded ? 2 : 1 }}>
                      <Chip
                        label="مشاهده جزئیات"
                        icon={<Assessment />}
                        color="primary"
                        variant="outlined"
                        onClick={() =>
                          navigate(`/therapy/result/${response.id}`)
                        }
                        sx={{
                          fontWeight: 500,
                          borderRadius: 2,
                          py: 0.5,
                          px: 1.5,
                        }}
                      />
                    </Box>
                  </Box>
                </Card>
              </Grow>
            );
          })}
        </Stack>
      ) : (
        <Alert severity="info" sx={{ mt: 3 }}>
          هنوز پرسشنامه‌ای تکمیل نکرده‌اید.
        </Alert>
      )}
    </Container>
  );
};

export default QuestionnaireHistory;
