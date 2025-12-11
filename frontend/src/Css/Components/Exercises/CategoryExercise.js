import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardMedia,
  CardContent,
  Button,
  Chip,
  Stack,
  IconButton,
  TextField,
  InputAdornment,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Skeleton,
  Alert,
  Breadcrumbs,
  Link,
  Paper,
  Fade,
  Grow,
  useTheme,
  useMediaQuery,
  alpha,
} from "@mui/material";
import {
  ArrowBack,
  Search,
  FilterList,
  AccessTime,
  FitnessCenter,
  PlayArrow,
  Clear,
  Home,
  NavigateNext,
  TrendingFlat,
  LocalFireDepartment,
  Speed,
} from "@mui/icons-material";
import { motion, AnimatePresence } from "framer-motion";
import { MS_COLORS, MS_GRADIENTS } from "../../../utils/Constant";
import exerciseService from "../../../Services/exercises";

const CategoryExercises = () => {
  const { categoryId } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isTablet = useMediaQuery(theme.breakpoints.down("md"));

  const [exercises, setExercises] = useState([]);
  const [categories, setCategories] = useState([]);
  const [currentCategory, setCurrentCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("all");
  const [sortBy, setSortBy] = useState("title");
  const [filteredExercises, setFilteredExercises] = useState([]);

  // Fetch category and exercises
  useEffect(() => {
    fetchData();
  }, [categoryId]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      // Get categories
      const categoriesResponse = await exerciseService.getCategories();
      const allCategories = categoriesResponse.results || categoriesResponse;
      setCategories(allCategories);

      const category = allCategories.find(
        (cat) => cat.id === parseInt(categoryId)
      );
      setCurrentCategory(category);

      // ⭐ حالا فیلتر سمت سرور کار می‌کنه
      const exercisesResponse = await exerciseService.getExercises({
        category: categoryId, // این درسته و سرور باید فیلتر کنه
      });

      const exercisesList = exercisesResponse.results || exercisesResponse;

      setExercises(exercisesList);
      setFilteredExercises(exercisesList);
    } catch (err) {
      setError("خطا در دریافت اطلاعات");
      console.error("Error:", err);
    } finally {
      setLoading(false);
    }
  };

  // Filter and sort exercises
  useEffect(() => {
    let filtered = [...exercises];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (ex) =>
          ex.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          ex.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          ex.muscles?.some((muscle) =>
            muscle.toLowerCase().includes(searchTerm.toLowerCase())
          )
      );
    }

    // Difficulty filter
    if (difficultyFilter !== "all") {
      filtered = filtered.filter((ex) => ex.difficulty === difficultyFilter);
    }
    console.log(filteredExercises);
    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "title":
          return (a.title || "").localeCompare(b.title || "", "fa");
        case "difficulty":
          return (a.difficulty || 0) - (b.difficulty || 0);
        case "duration":
          return (a.estimated_duration || 0) - (b.estimated_duration || 0);
        default:
          return 0;
      }
    });

    setFilteredExercises(filtered);
  }, [searchTerm, difficultyFilter, sortBy, exercises]);

  const getDifficultyStyle = (difficulty) => {
    switch (difficulty) {
      case "مبتدی":
        return {
          label: "آسان",
          bgcolor: alpha(MS_COLORS.primary, 0.1),
          color: MS_COLORS.primary,
          icon: <Speed sx={{ fontSize: 14 }} />,
        };
      case "متوسط":
        return {
          label: "متوسط",
          bgcolor: alpha(MS_COLORS.secondaryVeryLight, 0.1),
          color: MS_COLORS.secondaryVeryLight,
          icon: <TrendingFlat sx={{ fontSize: 14 }} />,
        };
      case "پیشرفته":
        return {
          label: "سخت",
          bgcolor: alpha(MS_COLORS.secondary, 0.1),
          color: MS_COLORS.secondary,
          icon: <LocalFireDepartment sx={{ fontSize: 14 }} />,
        };
      default:
        return {
          label: "نامشخص",
          bgcolor: "#F5F5F5",
          color: "#757575",
          icon: null,
        };
    }
  };

  const handleExerciseClick = (exerciseId) => {
    navigate(`/exercises/${exerciseId}`);
  };

  const clearSearch = () => {
    setSearchTerm("");
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Stack spacing={3}>
          <Skeleton variant="text" width={300} height={40} />
          <Skeleton
            variant="rectangular"
            height={200}
            sx={{ borderRadius: 3 }}
          />
          <Grid container spacing={{ xs: 2, md: 3 }}>
            {[1, 2, 3, 4].map((i) => (
              <Grid item xs={6} md={3} key={i}>
                <Card sx={{ borderRadius: 3, overflow: "hidden" }}>
                  <Skeleton variant="rectangular" height={140} />
                  <Box sx={{ p: 2 }}>
                    <Skeleton variant="text" height={28} />
                    <Skeleton variant="text" width="60%" />
                    <Skeleton
                      variant="rectangular"
                      height={36}
                      sx={{ mt: 2, borderRadius: 2 }}
                    />
                  </Box>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Stack>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={fetchData}>
              تلاش مجدد
            </Button>
          }
          sx={{ borderRadius: 2 }}
        >
          {error}
        </Alert>
      </Container>
    );
  }

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#F8F9FA" }}>
      <Container maxWidth="lg" sx={{ py: { xs: 2, md: 4 } }}>
        {/* Breadcrumbs */}
        <Breadcrumbs
          separator={
            <NavigateNext fontSize="small" sx={{ color: "grey.400" }} />
          }
          sx={{ mb: 3 }}
        >
          <Link
            underline="hover"
            sx={{
              display: "flex",
              alignItems: "center",
              color: "grey.600",
              cursor: "pointer",
              fontSize: "0.875rem",
            }}
            onClick={() => navigate("/")}
          >
            <Home sx={{ mr: 0.5, fontSize: 18 }} />
            خانه
          </Link>
          <Link
            underline="hover"
            color="grey.600"
            sx={{ cursor: "pointer", fontSize: "0.875rem" }}
            onClick={() => navigate("/exercises")}
          >
            تمرینات
          </Link>
          <Typography color="text.primary" fontSize="0.875rem" fontWeight={500}>
            {currentCategory?.title || "دسته‌بندی"}
          </Typography>
        </Breadcrumbs>

        {/* Hero Header */}
        <Fade in timeout={500}>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 3, md: 4 },
              mb: 4,
              borderRadius: 4,
              background: MS_GRADIENTS.physical,
              position: "relative",
              overflow: "hidden",
              color: "white",
            }}
          >
            {/* Background Pattern */}
            <Box
              sx={{
                position: "absolute",
                top: -50,
                right: -50,
                width: 300,
                height: 300,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.05)",
              }}
            />
            <Box
              sx={{
                position: "absolute",
                bottom: -100,
                left: -100,
                width: 250,
                height: 250,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.03)",
              }}
            />

            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", sm: "center" }}
              spacing={3}
              position="relative"
            >
              <Box>
                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 800,
                    mb: 1.5,
                    fontSize: { xs: "1.75rem", md: "2.25rem" },
                  }}
                >
                  {currentCategory?.title || "همه تمرینات"}
                </Typography>
                {currentCategory?.description && (
                  <Typography
                    variant="body1"
                    sx={{
                      mb: 2,
                      opacity: 0.9,
                      maxWidth: 600,
                      fontSize: "0.95rem",
                    }}
                  >
                    {currentCategory.description}
                  </Typography>
                )}
                <Stack direction="row" spacing={1.5}>
                  <Chip
                    label={`${filteredExercises.length} تمرین`}
                    sx={{
                      backgroundColor: "rgba(255,255,255,0.2)",
                      color: "white",
                      fontWeight: 600,
                      backdropFilter: "blur(10px)",
                      border: "1px solid rgba(255,255,255,0.2)",
                    }}
                  />
                  {currentCategory?.exercises_count && (
                    <Chip
                      label={`از ${currentCategory.exercises_count} تمرین کل`}
                      sx={{
                        backgroundColor: "transparent",
                        color: "white",
                        fontWeight: 500,
                        border: "1px solid rgba(255,255,255,0.3)",
                      }}
                    />
                  )}
                </Stack>
              </Box>
              <Button
                startIcon={<ArrowBack />}
                onClick={() => navigate("/exercises")}
                sx={{
                  textTransform: "none",
                  color: "white",
                  borderColor: "rgba(255,255,255,0.3)",
                  backdropFilter: "blur(10px)",
                  px: 3,
                  py: 1.2,
                  "&:hover": {
                    borderColor: "white",
                    backgroundColor: "rgba(255,255,255,0.1)",
                  },
                }}
                variant="outlined"
              >
                بازگشت
              </Button>
            </Stack>
          </Paper>
        </Fade>

        {/* Filters */}
        <Grow in timeout={700}>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2, md: 2.5 },
              mb: 4,
              borderRadius: 3,
              backgroundColor: "white",
              boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
            }}
          >
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={5}>
                <TextField
                  fullWidth
                  size={isMobile ? "small" : "medium"}
                  placeholder="جستجوی تمرین، عضله..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search sx={{ color: MS_COLORS.secondary }} />
                      </InputAdornment>
                    ),
                    endAdornment: searchTerm && (
                      <InputAdornment position="end">
                        <IconButton size="small" onClick={clearSearch}>
                          <Clear fontSize="small" />
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 2.5,
                      backgroundColor: "#F8F9FA",
                      "& fieldset": {
                        borderColor: "transparent",
                      },
                      "&:hover fieldset": {
                        borderColor: MS_COLORS.primaryLight,
                      },
                      "&.Mui-focused fieldset": {
                        borderColor: MS_COLORS.primary,
                      },
                    },
                  }}
                />
              </Grid>

              <Grid item xs={6} md={3}>
                <FormControl fullWidth size={isMobile ? "small" : "medium"}>
                  <InputLabel>سطح دشواری</InputLabel>
                  <Select
                    value={difficultyFilter}
                    label="سطح دشواری"
                    onChange={(e) => setDifficultyFilter(e.target.value)}
                    sx={{
                      borderRadius: 2.5,
                      backgroundColor: "#F8F9FA",
                    }}
                  >
                    <MenuItem value="all">همه سطوح</MenuItem>
                    <MenuItem value={1}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Speed
                          fontSize="small"
                          sx={{ color: MS_COLORS.primary }}
                        />
                        <span>آسان</span>
                      </Stack>
                    </MenuItem>
                    <MenuItem value={2}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <TrendingFlat
                          fontSize="small"
                          sx={{ color: MS_COLORS.secondaryVeryLight }}
                        />
                        <span>متوسط</span>
                      </Stack>
                    </MenuItem>
                    <MenuItem value={3}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <LocalFireDepartment
                          fontSize="small"
                          sx={{ color: MS_COLORS.secondary }}
                        />
                        <span>سخت</span>
                      </Stack>
                    </MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={6} md={3}>
                <FormControl fullWidth size={isMobile ? "small" : "medium"}>
                  <InputLabel>مرتب‌سازی</InputLabel>
                  <Select
                    value={sortBy}
                    label="مرتب‌سازی"
                    onChange={(e) => setSortBy(e.target.value)}
                    sx={{
                      borderRadius: 2.5,
                      backgroundColor: "#F8F9FA",
                    }}
                  >
                    <MenuItem value="title">عنوان</MenuItem>
                    <MenuItem value="difficulty">سطح دشواری</MenuItem>
                    <MenuItem value="duration">مدت زمان</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={1}>
                <Stack
                  direction="row"
                  spacing={1}
                  alignItems="center"
                  justifyContent={{ xs: "center", md: "flex-end" }}
                >
                  <IconButton
                    sx={{
                      backgroundColor: MS_COLORS.primaryLight,
                      color: "white",
                      "&:hover": {
                        backgroundColor: MS_COLORS.primary,
                      },
                    }}
                  >
                    <FilterList />
                  </IconButton>
                </Stack>
              </Grid>
            </Grid>
          </Paper>
        </Grow>

        {/* Exercise Cards */}
        <AnimatePresence mode="wait">
          {filteredExercises.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Paper
                elevation={0}
                sx={{
                  p: 6,
                  borderRadius: 3,
                  textAlign: "center",
                  backgroundColor: "white",
                }}
              >
                <FitnessCenter
                  sx={{
                    fontSize: 80,
                    color: "#E0E0E0",
                    mb: 2,
                  }}
                />
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  تمرینی یافت نشد
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  با تغییر فیلترها یا کلمات جستجو دوباره امتحان کنید
                </Typography>
                <Button
                  variant="outlined"
                  sx={{ mt: 3 }}
                  onClick={() => {
                    setSearchTerm("");
                    setDifficultyFilter("all");
                  }}
                >
                  پاک کردن فیلترها
                </Button>
              </Paper>
            </motion.div>
          ) : (
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                mx: -1.5, // margin منفی برای جبران padding آیتم‌ها
              }}
            >
              {filteredExercises.map((exercise, index) => (
                <Box
                  key={exercise.id}
                  sx={{
                    width: {
                      xs: "50%", // موبایل: 2 ستون
                      sm: "50%", // تبلت کوچک: 2 ستون
                      md: "33.333%", // تبلت: 3 ستون
                      lg: "25%", // دسکتاپ: 4 ستون
                    },
                    px: 1.5, // padding برای فاصله بین کارت‌ها
                    pb: 3, // padding پایین برای فاصله عمودی
                  }}
                >
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ y: -5 }}
                    style={{ height: "100%" }}
                  >
                    <Card
                      sx={{
                        height: "100%",
                        borderRadius: 3,
                        overflow: "hidden",
                        cursor: "pointer",
                        transition: "all 0.3s ease",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                        display: "flex",
                        flexDirection: "column",
                        "&:hover": {
                          boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                        },
                      }}
                      onClick={() => handleExerciseClick(exercise.id)}
                    >
                      {/* Exercise Image */}
                      <Box sx={{ position: "relative", flexShrink: 0 }}>
                        <CardMedia
                          component="img"
                          height={isMobile ? 140 : 180}
                          image={exercise.main_image || "/default-exercise.jpg"}
                          alt={exercise.title}
                          sx={{
                            objectFit: "cover",
                            backgroundColor: "#F5F5F5",
                          }}
                        />

                        {/* Difficulty Badge */}
                        <Chip
                          size="small"
                          icon={
                            getDifficultyStyle(exercise.difficulty_display).icon
                          }
                          label={
                            getDifficultyStyle(exercise.difficulty_display)
                              .label
                          }
                          sx={{
                            position: "absolute",
                            top: 10,
                            right: 10,
                            backgroundColor: getDifficultyStyle(
                              exercise.difficulty_display
                            ).bgcolor,
                            color: getDifficultyStyle(
                              exercise.difficulty_display
                            ).color,
                            fontWeight: 600,
                            backdropFilter: "blur(10px)",
                          }}
                        />

                        {/* Duration Badge */}
                        {exercise.estimated_duration && (
                          <Chip
                            size="small"
                            icon={<AccessTime sx={{ fontSize: 14 }} />}
                            label={`${exercise.estimated_duration} دقیقه`}
                            sx={{
                              position: "absolute",
                              bottom: 10,
                              left: 10,
                              backgroundColor: "rgba(255,255,255,0.9)",
                              fontWeight: 500,
                              backdropFilter: "blur(10px)",
                            }}
                          />
                        )}
                      </Box>

                      {/* Card Content */}
                      <CardContent
                        sx={{
                          p: 2,
                          flexGrow: 1,
                          display: "flex",
                          flexDirection: "column",
                        }}
                      >
                        <Typography
                          variant="subtitle1"
                          sx={{
                            fontWeight: 700,
                            mb: 0.5,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                            fontSize: { xs: "0.9rem", md: "1rem" },
                          }}
                        >
                          {exercise.title}
                        </Typography>

                        {/* Muscles */}
                        {exercise.muscles && exercise.muscles.length > 0 && (
                          <Stack
                            direction="row"
                            spacing={0.5}
                            sx={{ mb: 1.5 }}
                            flexWrap="wrap"
                          >
                            {exercise.muscles.slice(0, 2).map((muscle, idx) => (
                              <Chip
                                key={idx}
                                label={muscle}
                                size="small"
                                sx={{
                                  fontSize: "0.7rem",
                                  height: 20,
                                  backgroundColor: alpha(
                                    MS_COLORS.primaryLight,
                                    0.1
                                  ),
                                  color: MS_COLORS.primary,
                                  fontWeight: 500,
                                  mt: 0.5,
                                }}
                              />
                            ))}
                            {exercise.muscles.length > 2 && (
                              <Chip
                                label={`+${exercise.muscles.length - 2}`}
                                size="small"
                                sx={{
                                  fontSize: "0.7rem",
                                  height: 20,
                                  backgroundColor: "#F5F5F5",
                                  color: "text.secondary",
                                  mt: 0.5,
                                }}
                              />
                            )}
                          </Stack>
                        )}

                        {/* Short Description */}
                        {exercise.description && (
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                              mb: 2,
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              display: "-webkit-box",
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: "vertical",
                              fontSize: "0.8rem",
                              lineHeight: 1.6,
                              flexGrow: 1,
                            }}
                          >
                            {exercise.description}
                          </Typography>
                        )}

                        {/* Action Button */}
                        <Button
                          fullWidth
                          variant="contained"
                          startIcon={<PlayArrow />}
                          sx={{
                            borderRadius: 2,
                            textTransform: "none",
                            fontWeight: 600,
                            background: MS_GRADIENTS.physical,
                            boxShadow: "none",
                            py: 1,
                            mt: "auto", // برای چسباندن به پایین
                            "&:hover": {
                              transform: "translateY(-1px)",
                              boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                            },
                          }}
                        >
                          شروع تمرین
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                </Box>
              ))}
            </Box>
          )}
        </AnimatePresence>
      </Container>
    </Box>
  );
};

export default CategoryExercises;
