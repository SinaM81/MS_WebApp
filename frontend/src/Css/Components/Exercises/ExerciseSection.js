// components/therapy/ExerciseSection.jsx
import React, { useState, useEffect, useCallback } from "react"; // ✅ useCallback اضافه شد
import { useNavigate } from "react-router-dom";

import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  Button,
  Paper,
  Stack,
  Alert,
  CircularProgress,
  LinearProgress,
  Tabs,
  Tab,
  useTheme,
  useMediaQuery,
  CardMedia,
  Avatar,
  Fade,
  Grow,
  Container,
} from "@mui/material";
import {
  FitnessCenter,
  Pool,
  SelfImprovement,
  PlayArrow,
  TrendingUp,
  Timer,
  LocalFireDepartment,
  DirectionsRun,
  SportsMartialArts,
  CheckCircle,
  GroupWork,
  ArrowForward,
  AccessTime,
} from "@mui/icons-material";
import { motion } from "framer-motion";
import { MS_COLORS } from "../../../utils/Constant";
import exerciseService from "../../../Services/exercises";

const ExerciseSection = () => {
  const [categories, setCategories] = useState([]);
  const [exercises, setExercises] = useState([]);
  const [exerciseLogs, setExerciseLogs] = useState([]); // ✅ اضافه شد
  const [userStats, setUserStats] = useState(null);
  const [selectedTab, setSelectedTab] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isTablet = useMediaQuery(theme.breakpoints.down("md"));

  const fetchInitialData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [categoriesData, exercisesData, logsData] = await Promise.all([
        exerciseService.getCategories(),
        exerciseService.getExercises(),
        exerciseService.getExerciseLogs(),
      ]);

      setCategories(categoriesData);
      setExercises(exercisesData);
      setExerciseLogs(logsData); // ✅ حالا کار می‌کند
    } catch (err) {
      console.error("Error fetching initial data:", err);
      setError("خطا در دریافت اطلاعات. لطفاً دوباره تلاش کنید.");

      setCategories([]);
      setExercises([]);
      setExerciseLogs([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  // فیلتر تمرین‌ها بر اساس دسته‌بندی
  const filterByCategory = async (categoryId) => {
    setLoading(true);
    try {
      const data = categoryId
        ? await exerciseService.getExercisesByCategory(categoryId)
        : await exerciseService.getExercises();

      setExercises(data);
    } catch (err) {
      console.error("Error filtering exercises:", err);
    } finally {
      setLoading(false);
    }
  };

  // آیکون‌های دسته‌بندی با رنگ خنثی
  const getCategoryIcon = (typeCode) => {
    const icons = {
      resistance: (
        <FitnessCenter sx={{ fontSize: 28, color: MS_COLORS.primary }} />
      ),
      aquatic: <Pool sx={{ fontSize: 28, color: MS_COLORS.primary }} />,
      stretching: (
        <SelfImprovement sx={{ fontSize: 28, color: MS_COLORS.primary }} />
      ),
      cardio: <DirectionsRun sx={{ fontSize: 28, color: MS_COLORS.primary }} />,
      martial: (
        <SportsMartialArts sx={{ fontSize: 28, color: MS_COLORS.primary }} />
      ),
      group: <GroupWork sx={{ fontSize: 28, color: MS_COLORS.primary }} />,
    };
    return (
      icons[typeCode] || (
        <FitnessCenter sx={{ fontSize: 28, color: "#616161" }} />
      )
    );
  };
  const handleExerciseStart = (exerciseId) => {
    // گزینه 1: هدایت به صفحه جزئیات تمرین
    navigate(`/exercises/${exerciseId}`);

    // گزینه 2: اگر می‌خواهید مستقیم به صفحه شروع تمرین برود
    // navigate(`/exercises/${exerciseId}/start`);

    // گزینه 3: فعلاً فقط console.log (برای تست)
    // console.log('Starting exercise:', exerciseId);
  };
  const handleCategoryClick = (categoryId) => {
    navigate(`/exercises/category/${categoryId}`);
  };
  // رنگ‌بندی خنثی برای سطوح دشواری
  const getDifficultyStyle = (level) => {
    const styles = {
      beginner: {
        bgcolor: "#E8F5E9",
        color: "#2E7D32",
        label: "مبتدی",
      },
      intermediate: {
        bgcolor: "#FFF3E0",
        color: "#E65100",
        label: "متوسط",
      },
      advanced: {
        bgcolor: "#FFEBEE",
        color: "#C62828",
        label: "پیشرفته",
      },
    };
    return (
      styles[level] || { bgcolor: "#F5F5F5", color: "#757575", label: level }
    );
  };
  if (loading) {
    return (
      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        minHeight={400}
      >
        <CircularProgress size={48} thickness={3} sx={{ color: "grey.600" }} />
        <Typography variant="body1" sx={{ mt: 2, color: "text.secondary" }}>
          در حال بارگذاری...
        </Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Fade in>
        <Box py={2}>
          <Alert
            severity="error"
            sx={{
              borderRadius: 3,
              border: "1px solid",
              borderColor: "error.light",
            }}
          >
            {error}
          </Alert>
        </Box>
      </Fade>
    );
  }

  return (
    <Box sx={{ py: 6, backgroundColor: "#FAFAFA", minHeight: "100vh" }}>
      <Container maxWidth="lg">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Header - Simple & Clean */}
          <Box textAlign="center" mb={6}>
            <Typography
              variant="h3"
              sx={{
                fontWeight: 800,
                color: MS_COLORS.secondary,
                mb: 2,
                fontSize: { xs: "1.5rem", md: "2.5rem" },
              }}
            >
              برنامه ورزشی شما
            </Typography>
            <Typography
              variant="h6"
              sx={{
                color: "grey.600",
                fontWeight: 400,
                fontSize: { xs: "0.8rem", md: "1rem" },
              }}
            >
              مسیر سلامتی و تناسب اندام شما
            </Typography>
          </Box>

          {/* User Stats - Neutral Design */}
          {userStats && (
            <Grow in timeout={600}>
              <Card
                sx={{
                  mb: 5,
                  borderRadius: 4,
                  backgroundColor: "white",
                  border: "1px solid",
                  borderColor: "grey.200",
                  boxShadow: "0 4px 6px rgba(0,0,0,0.04)",
                  overflow: "visible",
                  position: "relative",
                }}
              >
                <CardContent sx={{ p: { xs: 3, md: 4 } }}>
                  <Grid container spacing={3}>
                    {[
                      {
                        icon: <CheckCircle sx={{ color: MS_COLORS.primary }} />,
                        value: userStats.overview?.total_sessions || 0,
                        label: "جلسه تمرین",
                      },
                      {
                        icon: <Timer sx={{ color: MS_COLORS.primary }} />,
                        value: Math.round(
                          (userStats.overview?.total_duration_minutes || 0) / 60
                        ),
                        label: "ساعت تمرین",
                      },
                      {
                        icon: (
                          <LocalFireDepartment
                            sx={{ color: MS_COLORS.primary }}
                          />
                        ),
                        value: userStats.overview?.total_calories_burned || 0,
                        label: "کالری سوخته",
                      },
                      {
                        icon: <TrendingUp sx={{ color: MS_COLORS.primary }} />,
                        value: userStats.streaks?.current_streak_days || 0,
                        label: "روز متوالی",
                      },
                    ].map((stat, index) => (
                      <Grid item xs={6} sm={3} key={index}>
                        <Paper
                          elevation={0}
                          sx={{
                            p: 2.5,
                            bgcolor: "grey.50",
                            borderRadius: 3,
                            textAlign: "center",
                            height: "100%",
                            transition: "all 0.3s ease",
                            border: "1px solid",
                            borderColor: "grey.100",
                            "&:hover": {
                              bgcolor: "grey.100",
                              transform: "translateY(-4px)",
                              boxShadow: "0 8px 16px rgba(0,0,0,0.08)",
                            },
                          }}
                        >
                          <Avatar
                            sx={{
                              bgcolor: "white",
                              width: 48,
                              height: 48,
                              margin: "0 auto",
                              mb: 1.5,
                              border: "1px solid",
                              borderColor: MS_COLORS.primary,
                            }}
                          >
                            {stat.icon}
                          </Avatar>
                          <Typography
                            variant="h5"
                            sx={{
                              fontWeight: 700,
                              color: MS_COLORS.primaryLight,
                              mb: 0.5,
                            }}
                          >
                            {stat.value}
                          </Typography>
                          <Typography
                            variant="body2"
                            sx={{
                              color: "grey.600",
                              fontWeight: 500,
                            }}
                          >
                            {stat.label}
                          </Typography>
                        </Paper>
                      </Grid>
                    ))}
                  </Grid>

                  {/* Progress Bar */}
                  <Box mt={4} px={2}>
                    <Box display="flex" justifyContent="space-between" mb={1.5}>
                      <Typography
                        variant="body1"
                        sx={{ color: "grey.700", fontWeight: 500 }}
                      >
                        پیشرفت این هفته
                      </Typography>
                      <Typography
                        variant="body1"
                        sx={{ color: "grey.900", fontWeight: 600 }}
                      >
                        {userStats.weekly_stats?.sessions || 0} از 7 روز
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={(userStats.weekly_stats?.sessions || 0) * 14.28}
                      sx={{
                        height: 8,
                        borderRadius: 4,
                        bgcolor: "grey.200",
                        "& .MuiLinearProgress-bar": {
                          borderRadius: 4,
                          bgcolor: MS_COLORS.primaryLight,
                        },
                      }}
                    />
                  </Box>
                </CardContent>
              </Card>
            </Grow>
          )}

          {/* Tabs - Clean Design */}
          <Paper
            sx={{
              mb: 4,
              borderRadius: 3,
              backgroundColor: "white",
              border: "1px solid",
              borderColor: "grey.200",
              overflow: "hidden",
            }}
          >
            <Tabs
              value={selectedTab}
              onChange={(e, newValue) => setSelectedTab(newValue)}
              variant={isMobile ? "scrollable" : "fullWidth"}
              scrollButtons={isMobile ? "auto" : false}
              sx={{
                "& .MuiTab-root": {
                  fontSize: "1rem",
                  fontWeight: 600,
                  py: 2.5,
                  textTransform: "none",
                  color: MS_COLORS.secondaryVeryLight,
                  "&.Mui-selected": {
                    color: MS_COLORS.secondary,
                  },
                },
                "& .MuiTabs-indicator": {
                  height: 3,
                  backgroundColor: MS_COLORS.secondary,
                },
              }}
            >
              <Tab label="دسته‌بندی ورزش‌ها" />
              <Tab label="ورزش‌های پیشنهادی" />
            </Tabs>
          </Paper>

          {selectedTab === 0 && (
            <Fade in timeout={400}>
              <Box sx={{ width: "100%", px: 0 }}>
                <Grid
                  container
                  spacing={{ xs: 2, sm: 2.5, md: 3 }}
                  sx={{
                    width: "100%",
                    margin: 0, // حذف margin اضافی
                    "--Grid-borderWidth": "0px", // حذف border اضافی MUI
                    "& > .MuiGrid-item": {
                      // استایل مستقیم به آیتم‌ها
                      paddingTop: { xs: "16px", sm: "20px", md: "24px" },
                      paddingLeft: { xs: "16px", sm: "20px", md: "24px" },
                    },
                    justifyContent: "center",
                  }}
                >
                  {categories.map((category, index) => (
                    <Grid
                      item
                      xs={12}
                      sm={6}
                      md={4}
                      key={category.id}
                      sx={{
                        maxWidth: "100% !important", // اجبار به رعایت عرض
                        flexBasis: {
                          xs: "85% !important",
                          sm: "40% !important",
                          md: "30% !important",
                        },
                      }}
                    >
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        style={{
                          height: "100%",
                          width: "100%", // اضافه کردن width
                          display: "block", // اضافه کردن display
                        }}
                      >
                        <Card
                          sx={{
                            width: "100%", // اجبار به تمام عرض
                            maxWidth: "100%", // محدودیت عرض
                            height: "100%",
                            minHeight: { xs: 280, sm: 300, md: 320 }, // حداقل ارتفاع
                            display: "flex",
                            flexDirection: "column",
                            borderRadius: { xs: 2, sm: 2.5, md: 3 },
                            border: "1px solid",
                            borderColor: "grey.200",
                            backgroundColor: "white",
                            transition: "all 0.3s ease",
                            cursor: "pointer",
                            overflow: "hidden", // جلوگیری از overflow
                            "&:hover": {
                              transform: "translateY(-8px)",
                              boxShadow: "0 12px 24px rgba(0,0,0,0.1)",
                              borderColor: "grey.300",
                            },
                          }}
                        >
                          <CardContent
                            sx={{
                              p: { xs: 2, sm: 2.5, md: 3 },
                              flexGrow: 1,
                              display: "flex",
                              flexDirection: "column",
                              width: "100%", // اضافه کردن width
                            }}
                          >
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                height: { xs: 80, sm: 90, md: 100 },
                                backgroundColor: "grey.50",
                                borderRadius: 2,
                                mb: { xs: 2, sm: 2.5, md: 3 },
                              }}
                            >
                              <Avatar
                                sx={{
                                  width: { xs: 48, sm: 56, md: 64 },
                                  height: { xs: 48, sm: 56, md: 64 },
                                  backgroundColor: "white",
                                  border: "2px solid",
                                  borderColor: MS_COLORS.primary,
                                }}
                              >
                                {getCategoryIcon(category.type_code)}
                              </Avatar>
                            </Box>

                            <Typography
                              variant="h6"
                              sx={{
                                fontWeight: 700,
                                color: "grey.900",
                                mb: 1,
                                textAlign: "center",
                                fontSize: {
                                  xs: "1rem",
                                  sm: "1.1rem",
                                  md: "1.25rem",
                                },
                              }}
                            >
                              {category.title}
                            </Typography>

                            <Typography
                              variant="body2"
                              sx={{
                                color: "grey.600",
                                textAlign: "center",
                                mb: { xs: 2, sm: 2.5, md: 3 },
                                fontSize: {
                                  xs: "0.875rem",
                                  sm: "0.875rem",
                                  md: "0.875rem",
                                },
                                minHeight: {
                                  xs: "auto",
                                  sm: "40px",
                                  md: "40px",
                                },
                                display: "-webkit-box",
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: "vertical",
                                overflow: "hidden",
                              }}
                            >
                              {category.description ||
                                `${category.exercise_count || 0} تمرین موجود`}
                            </Typography>

                            <Stack
                              direction="row"
                              spacing={1}
                              justifyContent="center"
                              mb={{ xs: 2, sm: 2.5, md: 3 }}
                              sx={{ mt: "auto" }}
                            >
                              <Chip
                                size="small"
                                label={`${category.exercise_count || 0} تمرین`}
                                sx={{
                                  backgroundColor: "grey.100",
                                  color: "grey.700",
                                  fontWeight: 500,
                                  fontSize: { xs: "0.75rem", sm: "0.8125rem" },
                                }}
                              />
                            </Stack>

                            <Button
                              fullWidth
                              endIcon={
                                <ArrowForward
                                  sx={{ fontSize: { xs: 16, sm: 18, md: 20 } }}
                                />
                              }
                              onClick={() => handleCategoryClick(category.id)}
                              sx={{
                                textTransform: "none",
                                fontWeight: 600,
                                borderRadius: { xs: 1.5, sm: 2 },
                                backgroundColor: MS_COLORS.secondary,
                                color: "white",
                                py: { xs: 1, sm: 1.1, md: 1.2 },
                                fontSize: {
                                  xs: "0.55rem",
                                  sm: "0.6rem",
                                  md: "0.8rem",
                                },
                                "&:hover": {
                                  backgroundColor: "grey.800",
                                },
                              }}
                            >
                              مشاهده تمرین‌ها
                            </Button>
                          </CardContent>
                        </Card>
                      </motion.div>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            </Fade>
          )}

          {selectedTab === 1 && (
            <Fade in timeout={400}>
              <Box sx={{ width: "100%" }}>
                <Box
                  sx={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: { xs: 2, sm: 2, md: 2.5 },
                    justifyContent: "flex-start",
                  }}
                >
                  {exercises.map((exercise, index) => {
                    const diff = getDifficultyStyle(exercise.difficulty);
                    return (
                      <motion.div
                        key={exercise.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        style={{
                          // تنظیم width دستی برای هر breakpoint
                          width: "calc(33.333% - 20px)", // دسکتاپ: 3 ستون
                          "@media (max-width: 900px)": {
                            width: "calc(50% - 16px)", // تبلت: 2 ستون
                          },
                          "@media (max-width: 600px)": {
                            width: "100%", // موبایل: 1 ستون
                          },
                        }}
                      >
                        <Card
                          sx={{
                            height: "100%",
                            display: "flex",
                            flexDirection: "column",
                            borderRadius: 1.5,
                            border: "1px solid #F0F0F0",
                            backgroundColor: "#FFFFFF",
                            boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)",
                            overflow: "hidden",
                            transition: "all 0.2s ease",
                            "&:hover": {
                              transform: "translateY(-2px)",
                              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
                              borderColor: "#E0E0E0",
                            },
                          }}
                        >
                          {exercise.main_image ? (
                            <Box
                              sx={{
                                position: "relative",
                                paddingTop: "45%",
                                backgroundColor: "grey.50",
                                overflow: "hidden",
                              }}
                            >
                              <CardMedia
                                component="img"
                                image={exercise.main_image}
                                alt={exercise.title}
                                sx={{
                                  position: "absolute",
                                  top: 0,
                                  left: 0,
                                  width: "100%",
                                  height: "100%",
                                  objectFit: "cover",
                                }}
                              />
                              {exercise.is_featured && (
                                <Chip
                                  label="ویژه"
                                  size="small"
                                  sx={{
                                    position: "absolute",
                                    top: 8,
                                    right: 8,
                                    backgroundColor: "rgba(255, 215, 0, 0.9)",
                                    color: "#000",
                                    fontWeight: 600,
                                    fontSize: "0.65rem",
                                    height: 20,
                                  }}
                                />
                              )}
                            </Box>
                          ) : (
                            <Box
                              sx={{
                                height: 120,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                backgroundColor: "#FAFAFA",
                                position: "relative",
                              }}
                            >
                              <FitnessCenter
                                sx={{
                                  fontSize: 40,
                                  color: "#E0E0E0",
                                }}
                              />
                              {exercise.is_featured && (
                                <Chip
                                  label="ویژه"
                                  size="small"
                                  sx={{
                                    position: "absolute",
                                    top: 8,
                                    right: 8,
                                    backgroundColor: "#FFD700",
                                    color: "#000",
                                    fontWeight: 600,
                                    fontSize: "0.65rem",
                                    height: 20,
                                  }}
                                />
                              )}
                            </Box>
                          )}

                          <CardContent
                            sx={{
                              flexGrow: 1,
                              p: 1.5,
                              display: "flex",
                              flexDirection: "column",
                            }}
                          >
                            <Typography
                              variant="subtitle1"
                              sx={{
                                fontWeight: 600,
                                color: "#212121",
                                fontSize: "0.95rem",
                                lineHeight: 1.2,
                                mb: 0.3,
                              }}
                            >
                              {exercise.title}
                            </Typography>

                            <Typography
                              variant="caption"
                              sx={{
                                color: "#9E9E9E",
                                fontWeight: 500,
                                mb: 1,
                                fontSize: "0.75rem",
                              }}
                            >
                              {exercise.category_name}
                            </Typography>

                            {exercise.description && (
                              <Typography
                                variant="body2"
                                sx={{
                                  color: "#616161",
                                  mb: 1.5,
                                  fontSize: "0.8rem",
                                  lineHeight: 1.4,
                                  overflow: "hidden",
                                  display: "-webkit-box",
                                  WebkitLineClamp: 2,
                                  WebkitBoxOrient: "vertical",
                                  minHeight: "36px",
                                }}
                              >
                                {exercise.description}
                              </Typography>
                            )}

                            {exercise.muscle_groups_names?.length > 0 && (
                              <Stack
                                direction="row"
                                spacing={0.5}
                                sx={{ mb: 1, flexWrap: "wrap", gap: 0.5 }}
                              >
                                {exercise.muscle_groups_names
                                  .slice(0, 2)
                                  .map((muscle, idx) => (
                                    <Chip
                                      key={idx}
                                      label={muscle}
                                      size="small"
                                      sx={{
                                        backgroundColor: "#F5F5F5",
                                        color: "#616161",
                                        fontSize: "0.7rem",
                                        height: 20,
                                        fontWeight: 500,
                                        "& .MuiChip-label": {
                                          px: 1,
                                        },
                                      }}
                                    />
                                  ))}
                                {exercise.muscle_groups_names.length > 2 && (
                                  <Typography
                                    variant="caption"
                                    sx={{
                                      color: "#9E9E9E",
                                      fontSize: "0.7rem",
                                      display: "flex",
                                      alignItems: "center",
                                    }}
                                  >
                                    +{exercise.muscle_groups_names.length - 2}
                                  </Typography>
                                )}
                              </Stack>
                            )}

                            <Box
                              sx={{
                                mt: "auto",
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                              }}
                            >
                              <Chip
                                label={exercise.difficulty_display}
                                size="small"
                                sx={{
                                  backgroundColor: diff.bgcolor,
                                  color: diff.color,
                                  fontWeight: 600,
                                  fontSize: "0.7rem",
                                  height: 22,
                                }}
                              />

                              {exercise.estimated_duration && (
                                <Box
                                  sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 0.3,
                                  }}
                                >
                                  <AccessTime
                                    sx={{ fontSize: 14, color: "#9E9E9E" }}
                                  />
                                  <Typography
                                    variant="caption"
                                    sx={{
                                      color: "#757575",
                                      fontSize: "0.75rem",
                                      fontWeight: 500,
                                    }}
                                  >
                                    {Math.round(
                                      exercise.estimated_duration / 60
                                    )}{" "}
                                    دقیقه
                                  </Typography>
                                </Box>
                              )}
                            </Box>
                          </CardContent>

                          <Box sx={{ px: 1.5, pb: 1.5 }}>
                            <Button
                              fullWidth
                              size="small"
                              endIcon={
                                <PlayArrow
                                  sx={{
                                    fontSize: 16,
                                  }}
                                />
                              }
                              sx={{
                                textTransform: "none",
                                fontWeight: 600,
                                fontSize: "0.85rem",
                                color: "#424242",
                                backgroundColor: "#F5F5F5",
                                borderRadius: 1,
                                py: 0.8,
                                transition: "all 0.2s",
                                "&:hover": {
                                  backgroundColor: "#EEEEEE",
                                },
                              }}
                              onClick={() => handleExerciseStart(exercise.id)}
                            >
                              شروع تمرین
                            </Button>
                          </Box>
                        </Card>
                      </motion.div>
                    );
                  })}
                </Box>
              </Box>
            </Fade>
          )}
        </motion.div>
      </Container>
    </Box>
  );
};

export default ExerciseSection;
