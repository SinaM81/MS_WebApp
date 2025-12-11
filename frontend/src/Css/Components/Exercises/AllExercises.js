// src/components/exercises/AllExercises.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Container,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Typography,
  Box,
  Chip,
  IconButton,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  InputAdornment,
  Skeleton,
  Alert,
  Paper,
  Button,
  useTheme,
  useMediaQuery,
  alpha,
  Divider,
  Stack,
} from "@mui/material";
import {
  Search,
  FitnessCenter,
  Timer,
  LocalFireDepartment,
  TrendingFlat,
  Speed,
  Clear,
  PlayArrow,
  Info,
  Star,
  TrendingUp,
  Category,
} from "@mui/icons-material";
import { motion, AnimatePresence } from "framer-motion";
import exerciseService from "../../../Services/exercises";

// رنگ‌های سفارشی MS
const MS_COLORS = {
  primary: "#4A90E2",
  primaryDark: "#357ABD",
  secondary: "#FF6B6B",
  secondaryLight: "#FF8E8E",
  secondaryVeryLight: "#FFA5A5",
  success: "#5CB85C",
  background: "#F8F9FA",
  surface: "#FFFFFF",
  text: {
    primary: "#2C3E50",
    secondary: "#7F8C8D",
  },
  gradient: {
    primary: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    secondary: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
    success: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
    warm: "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
  },
};

const AllExercises = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isTablet = useMediaQuery(theme.breakpoints.down("md"));

  // States
  const [exercises, setExercises] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filteredExercises, setFilteredExercises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState("");
  const [sortBy, setSortBy] = useState("title");
  const [showFilters, setShowFilters] = useState(false);

  // Fetch data
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      // Get all exercises
      const [exercisesResponse, categoriesResponse] = await Promise.all([
        exerciseService.getExercises(),
        exerciseService.getCategories(),
      ]);

      const exercisesList = exercisesResponse.results || exercisesResponse;
      const categoriesList = categoriesResponse.results || categoriesResponse;

      setExercises(exercisesList);
      setFilteredExercises(exercisesList);
      setCategories(categoriesList);
    } catch (err) {
      setError("خطا در دریافت اطلاعات تمرینات");
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  };

  // Apply filters
  useEffect(() => {
    let filtered = [...exercises];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (exercise) =>
          exercise.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          exercise.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Category filter
    if (selectedCategory) {
      filtered = filtered.filter(
        (exercise) => exercise.category === parseInt(selectedCategory)
      );
    }

    // Difficulty filter
    if (selectedDifficulty) {
      filtered = filtered.filter(
        (exercise) => exercise.difficulty === parseInt(selectedDifficulty)
      );
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "title":
          return a.title.localeCompare(b.title, "fa");
        case "difficulty":
          return a.difficulty - b.difficulty;
        case "duration":
          return (a.estimated_duration || 0) - (b.estimated_duration || 0);
        case "featured":
          return b.is_featured - a.is_featured;
        default:
          return 0;
      }
    });

    setFilteredExercises(filtered);
  }, [searchTerm, selectedCategory, selectedDifficulty, sortBy, exercises]);

  // Clear filters
  const clearFilters = () => {
    setSearchTerm("");
    setSelectedCategory("");
    setSelectedDifficulty("");
    setSortBy("title");
  };

  // Get difficulty style
  const getDifficultyStyle = (difficulty) => {
    const styles = {
      1: {
        label: "آسان",
        bgcolor: alpha(MS_COLORS.success, 0.1),
        color: MS_COLORS.success,
        icon: <Speed sx={{ fontSize: 14 }} />,
      },
      2: {
        label: "متوسط",
        bgcolor: alpha(MS_COLORS.primary, 0.1),
        color: MS_COLORS.primary,
        icon: <TrendingFlat sx={{ fontSize: 14 }} />,
      },
      3: {
        label: "سخت",
        bgcolor: alpha(MS_COLORS.secondary, 0.1),
        color: MS_COLORS.secondary,
        icon: <LocalFireDepartment sx={{ fontSize: 14 }} />,
      },
    };
    return styles[difficulty] || styles[1];
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Typography
            variant="h3"
            component="h1"
            gutterBottom
            sx={{
              fontWeight: 700,
              background: MS_COLORS.gradient.primary,
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              textAlign: "center",
              mb: 1,
            }}
          >
            تمامی تمرینات
          </Typography>
          <Typography
            variant="subtitle1"
            sx={{
              textAlign: "center",
              color: MS_COLORS.text.secondary,
              mb: 3,
            }}
          >
            {exercises.length} تمرین در {categories.length} دسته‌بندی
          </Typography>
        </motion.div>
      </Box>
      {/* Filters */}
      <Paper
        elevation={0}
        sx={{
          p: 2,
          mb: 3,
          backgroundColor: alpha(MS_COLORS.primary, 0.03),
          border: `1px solid ${alpha(MS_COLORS.primary, 0.1)}`,
        }}
      >
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              size="small"
              placeholder="جستجو در تمرینات..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
                endAdornment: searchTerm && (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => setSearchTerm("")}>
                      <Clear />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          </Grid>

          {/* Category Filter */}
          <Grid item xs={12} sm={6} md={3}>
            <FormControl
              fullWidth
              size="small"
              sx={{
                minWidth: { xs: "100%", sm: 200, md: 180 },
              }}
            >
              <InputLabel id="category-select-label">دسته‌بندی</InputLabel>
              <Select
                labelId="category-select-label"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                label="دسته‌بندی"
                sx={{
                  borderRadius: 2,
                  "& .MuiSelect-select": {
                    display: "flex",
                    alignItems: "center",
                    minHeight: "1.4375em",
                    paddingY: "8.5px",
                  },
                }}
              >
                <MenuItem value="">
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      width: "100%",
                    }}
                  >
                    <Category sx={{ fontSize: 18 }} />
                    <span>همه دسته‌ها</span>
                  </Box>
                </MenuItem>
                {categories.map((category) => (
                  <MenuItem key={category.id} value={category.id}>
                    {category.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Difficulty Filter */}
          <Grid item xs={12} sm={6} md={3}>
            <FormControl
              fullWidth
              size="small"
              sx={{
                minWidth: { xs: "100%", sm: 200, md: 180 },
              }}
            >
              <InputLabel id="difficulty-select-label">سطح سختی</InputLabel>
              <Select
                labelId="difficulty-select-label"
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                label="سطح سختی"
                sx={{
                  borderRadius: 2,
                  "& .MuiSelect-select": {
                    display: "flex",
                    alignItems: "center",
                    minHeight: "1.4375em",
                    paddingY: "8.5px",
                  },
                }}
              >
                <MenuItem value="">
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      width: "100%",
                    }}
                  >
                    <TrendingUp sx={{ fontSize: 18 }} />
                    <span>همه سطوح</span>
                  </Box>
                </MenuItem>
                <MenuItem value="1">
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      width: "100%",
                    }}
                  >
                    <span style={{ color: "#4CAF50", fontSize: 20 }}>●</span>
                    <span>آسان</span>
                  </Box>
                </MenuItem>
                <MenuItem value="2">
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      width: "100%",
                    }}
                  >
                    <span style={{ color: "#FF9800", fontSize: 20 }}>●</span>
                    <span>متوسط</span>
                  </Box>
                </MenuItem>
                <MenuItem value="3">
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      width: "100%",
                    }}
                  >
                    <span style={{ color: "#f44336", fontSize: 20 }}>●</span>
                    <span>سخت</span>
                  </Box>
                </MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={6} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel>مرتب‌سازی</InputLabel>
              <Select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                label="مرتب‌سازی"
              >
                <MenuItem value="title">عنوان</MenuItem>
                <MenuItem value="difficulty">سختی</MenuItem>
                <MenuItem value="duration">مدت زمان</MenuItem>
                <MenuItem value="featured">ویژه</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={6} md={2}>
            <Button
              variant="outlined"
              fullWidth
              onClick={clearFilters}
              startIcon={<Clear />}
              sx={{
                borderColor: MS_COLORS.text.secondary,
                color: MS_COLORS.text.secondary,
                "&:hover": {
                  borderColor: MS_COLORS.secondary,
                  backgroundColor: alpha(MS_COLORS.secondary, 0.05),
                },
              }}
            >
              پاک کردن
            </Button>
          </Grid>
        </Grid>

        {/* Active filters chips */}
        {(searchTerm || selectedCategory || selectedDifficulty) && (
          <Box sx={{ mt: 2, display: "flex", gap: 1, flexWrap: "wrap" }}>
            {searchTerm && (
              <Chip
                size="small"
                label={`جستجو: ${searchTerm}`}
                onDelete={() => setSearchTerm("")}
              />
            )}
            {selectedCategory && (
              <Chip
                size="small"
                label={`دسته: ${
                  categories.find((c) => c.id === parseInt(selectedCategory))
                    ?.name
                }`}
                onDelete={() => setSelectedCategory("")}
              />
            )}
            {selectedDifficulty && (
              <Chip
                size="small"
                label={`سختی: ${
                  getDifficultyStyle(parseInt(selectedDifficulty)).label
                }`}
                onDelete={() => setSelectedDifficulty("")}
              />
            )}
          </Box>
        )}
      </Paper>
      {/* Results count */}
      {!loading && (
        <Typography
          variant="body2"
          sx={{ mb: 2, color: MS_COLORS.text.secondary }}
        >
          {filteredExercises.length} تمرین یافت شد
        </Typography>
      )}
      {/* Error */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}
      {/* Exercises Grid - نمایش کارت‌ها */}
      <Box sx={{ mt: 3 }}>
        {loading ? (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr", // موبایل: 1 ستون
                sm: "repeat(2, 1fr)", // تبلت: 2 ستون
                md: "repeat(3, 1fr)", // دسکتاپ متوسط: 3 ستون
                lg: "repeat(4, 1fr)", // دسکتاپ بزرگ: 4 ستون
              },
              gap: 2,
            }}
          >
            {[...Array(8)].map((_, index) => (
              <Skeleton
                key={index}
                variant="rectangular"
                height={320}
                sx={{ borderRadius: 2 }}
              />
            ))}
          </Box>
        ) : filteredExercises.length === 0 ? (
          <Paper
            sx={{
              p: 6,
              textAlign: "center",
              backgroundColor: alpha(MS_COLORS.background, 0.5),
            }}
          >
            <FitnessCenter
              sx={{ fontSize: 64, color: MS_COLORS.text.secondary, mb: 2 }}
            />
            <Typography variant="h6" color="text.secondary">
              تمرینی یافت نشد
            </Typography>
            <Button variant="outlined" sx={{ mt: 2 }} onClick={clearFilters}>
              پاک کردن فیلترها
            </Button>
          </Paper>
        ) : (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr", // موبایل: 1 ستون
                sm: "repeat(2, 1fr)", // تبلت: 2 ستون
                md: "repeat(3, 1fr)", // دسکتاپ متوسط: 3 ستون
                lg: "repeat(4, 1fr)", // دسکتاپ بزرگ: 4 ستون
              },
              gap: 2,
              width: "100%",
            }}
          >
            <AnimatePresence>
              {filteredExercises.map((exercise, index) => (
                <motion.div
                  key={exercise.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  whileHover={{ y: -4 }}
                  style={{ width: "100%" }}
                >
                  <Card
                    sx={{
                      height: "100%",
                      minHeight: 320,
                      display: "flex",
                      flexDirection: "column",
                      position: "relative",
                      overflow: "hidden",
                      cursor: "pointer",
                      transition: "all 0.3s ease",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                      "&:hover": {
                        boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
                        transform: "translateY(-2px)",
                      },
                    }}
                    onClick={() => navigate(`/exercises/${exercise.id}`)}
                  >
                    {/* Badge برای تمرینات ویژه */}
                    {exercise.is_featured && (
                      <Box
                        sx={{
                          position: "absolute",
                          top: 10,
                          right: 10,
                          zIndex: 2,
                          backgroundColor: MS_COLORS.secondary,
                          borderRadius: "50%",
                          p: 0.5,
                          boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
                        }}
                      >
                        <Star sx={{ color: "white", fontSize: 16 }} />
                      </Box>
                    )}

                    {/* نوار دسته‌بندی */}
                    {categories.find((c) => c.id === exercise.category) && (
                      <Box
                        sx={{
                          position: "absolute",
                          top: 10,
                          left: 10,
                          zIndex: 2,
                          backgroundColor: "rgba(0, 0, 0, 0.7)",
                          backdropFilter: "blur(4px)",
                          borderRadius: 1,
                          px: 1.5,
                          py: 0.5,
                        }}
                      >
                        <Typography
                          variant="caption"
                          sx={{
                            color: "white",
                            fontWeight: 500,
                            fontSize: "0.7rem",
                          }}
                        >
                          {
                            categories.find((c) => c.id === exercise.category)
                              ?.name
                          }
                        </Typography>
                      </Box>
                    )}

                    {/* تصویر تمرین */}
                    <Box
                      sx={{
                        position: "relative",
                        height: 180,
                        overflow: "hidden",
                      }}
                    >
                      <CardMedia
                        component="img"
                        height="180"
                        image={exercise.main_image}
                        alt={exercise.title}
                        sx={{
                          width: "100%",
                          objectFit: "cover",
                          backgroundColor: "#F5F5F5",
                        }}
                      />
                    </Box>

                    {/* محتوای کارت */}
                    <CardContent sx={{ flexGrow: 1, p: 2 }}>
                      <Typography
                        variant="subtitle1"
                        sx={{
                          fontWeight: 600,
                          mb: 0.5,
                          color: MS_COLORS.text.primary,
                          fontSize: "0.95rem",
                          lineHeight: 1.4,
                          minHeight: "1.4rem",
                        }}
                      >
                        {exercise.title}
                      </Typography>

                      {/* توضیحات کوتاه */}
                      {exercise.description && (
                        <Typography
                          variant="caption"
                          sx={{
                            color: MS_COLORS.text.secondary,
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            mb: 1,
                            lineHeight: 1.4,
                            minHeight: "2.8rem",
                          }}
                        >
                          {exercise.description}
                        </Typography>
                      )}

                      {/* اطلاعات تمرین */}
                      <Stack spacing={0.5}>
                        {/* سطح سختی */}
                        <Box>
                          <Chip
                            size="small"
                            label={
                              getDifficultyStyle(exercise.difficulty).label
                            }
                            icon={getDifficultyStyle(exercise.difficulty).icon}
                            sx={{
                              backgroundColor: getDifficultyStyle(
                                exercise.difficulty
                              ).bgcolor,
                              color: getDifficultyStyle(exercise.difficulty)
                                .color,
                              border: "none",
                              fontWeight: 500,
                              fontSize: "0.7rem",
                              height: 22,
                            }}
                          />
                        </Box>

                        {/* زمان و عضلات */}
                        <Stack
                          direction="row"
                          spacing={1.5}
                          alignItems="center"
                        >
                          {exercise.estimated_duration && (
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 0.5,
                              }}
                            >
                              <Timer
                                sx={{
                                  fontSize: 14,
                                  color: MS_COLORS.text.secondary,
                                }}
                              />
                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                {exercise.estimated_duration} دقیقه
                              </Typography>
                            </Box>
                          )}

                          {exercise.muscle_groups_names?.length > 0 && (
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 0.5,
                              }}
                            >
                              <FitnessCenter
                                sx={{
                                  fontSize: 14,
                                  color: MS_COLORS.text.secondary,
                                }}
                              />
                              <Typography
                                variant="caption"
                                color="text.secondary"
                                noWrap
                              >
                                {exercise.muscle_groups_names
                                  .slice(0, 2)
                                  .join("، ")}
                              </Typography>
                            </Box>
                          )}
                        </Stack>
                      </Stack>
                    </CardContent>

                    {/* دکمه‌های عملیات */}
                    <Divider />
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        p: 1,
                        backgroundColor: "rgba(248, 249, 250, 0.8)",
                      }}
                    >
                      <Button
                        size="small"
                        startIcon={<Info sx={{ fontSize: 16 }} />}
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/exercises/${exercise.id}`);
                        }}
                        sx={{
                          fontSize: "0.75rem",
                          color: MS_COLORS.primary,
                          "&:hover": {
                            backgroundColor: alpha(MS_COLORS.primary, 0.08),
                          },
                        }}
                      >
                        جزئیات
                      </Button>
                      <Button
                        size="small"
                        startIcon={<PlayArrow sx={{ fontSize: 16 }} />}
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/exercises/${exercise.id}/play`);
                        }}
                        sx={{
                          fontSize: "0.75rem",
                          color: MS_COLORS.secondary,
                          "&:hover": {
                            backgroundColor: alpha(MS_COLORS.secondary, 0.08),
                          },
                        }}
                      >
                        شروع
                      </Button>
                    </Box>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </Box>
        )}
      </Box>
    </Container>
  );
};

export default AllExercises;
