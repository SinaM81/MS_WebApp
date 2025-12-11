// src/pages/exercises/ExerciseDetail.jsx
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Container,
  Typography,
  Paper,
  Chip,
  Button,
  Grid,
  Divider,
  Skeleton,
  Alert,
  Tab,
  Tabs,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Snackbar,
  Stepper,
  Step,
  StepLabel,
  StepContent,
} from "@mui/material";
import {
  ArrowBack,
  FitnessCenter,
  Timer,
  PlayCircleOutline,
  CheckCircle,
  Warning,
  Info,
  LocalFireDepartment,
  EmojiEvents,
  SportsGymnastics,
} from "@mui/icons-material";
import { motion } from "framer-motion";
import { MS_GRADIENTS } from "../../../utils/Constant";
import exerciseService from "../../../Services/exercises";

// تابع اصلاح شده برای تبدیل مقادیر به آرایه
const parseToStringArray = (value) => {
  if (!value) return [];

  // اگر از قبل آرایه است
  if (Array.isArray(value)) {
    return value.filter((item) => item && item.toString().trim());
  }

  // اگر رشته است
  if (typeof value === "string") {
    return value.split(/\r?\n/).filter((item) => item.trim());
  }

  return [];
};

// تابع برای parse کردن کد embed
const parseEmbedCode = (embedCode) => {
  if (!embedCode) return null;

  if (embedCode.includes("<iframe")) {
    return embedCode.replace(
      "<iframe",
      '<iframe style="width: 100%; height: 100%; position: absolute; top: 0; left: 0; border-radius: 12px;"'
    );
  }

  if (embedCode.startsWith("http")) {
    if (embedCode.includes("youtube.com") || embedCode.includes("youtu.be")) {
      const videoId = embedCode.split("v=")[1] || embedCode.split("/").pop();
      return `<iframe src="https://www.youtube.com/embed/${videoId}" style="width: 100%; height: 100%; position: absolute; top: 0; left: 0; border-radius: 12px;" frameborder="0" allowfullscreen></iframe>`;
    }

    if (embedCode.includes("aparat.com")) {
      const videoId = embedCode.split("/v/")[1]?.split("?")[0];
      return `<iframe src="https://www.aparat.com/video/video/embed/videohash/${videoId}/vt/frame" style="width: 100%; height: 100%; position: absolute; top: 0; left: 0; border-radius: 12px;" allowFullScreen="true"></iframe>`;
    }

    return `<iframe src="${embedCode}" style="width: 100%; height: 100%; position: absolute; top: 0; left: 0; border-radius: 12px;" frameborder="0" allowfullscreen></iframe>`;
  }

  return embedCode;
};

// تبدیل difficulty به رنگ و آیکون
const getDifficultyInfo = (difficulty) => {
  const difficultyMap = {
    beginner: { label: "مبتدی", color: "#4caf50", icon: "🟢", level: 1 },
    intermediate: { label: "متوسط", color: "#ff9800", icon: "🟡", level: 2 },
    advanced: { label: "پیشرفته", color: "#f44336", icon: "🔴", level: 3 },
  };
  return (
    difficultyMap[difficulty] || {
      label: "نامشخص",
      color: "#9e9e9e",
      icon: "⚫",
      level: 0,
    }
  );
};

// تابستان پیشنهادی
function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`exercise-tabpanel-${index}`}
      aria-labelledby={`exercise-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

const ExerciseDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [exercise, setExercise] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  useEffect(() => {
    fetchExerciseDetail();
  }, [id]);

  const fetchExerciseDetail = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await exerciseService.getExerciseById(id);

      setExercise(data);

      if (data.is_completed_today) {
        setIsCompleted(true);
      }
    } catch (err) {
      setError("خطا در دریافت اطلاعات تمرین");
      console.error("Error fetching exercise:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async () => {
    try {
      // تغییر نام فیلد از exercise به exercise_id
      const logData = {
        exercise_id: parseInt(id), // تغییر اینجا
        duration_seconds: exercise.estimated_duration || 150,
        calories_burned: exercise.calories_burned || 0,
        repetitions: exercise.repetitions || 0,
        sets: exercise.sets || 0,
        notes: "تکمیل شده از طریق صفحه جزئیات",
      };

      console.log("Sending log data:", logData);

      await exerciseService.logExercise(id, logData);

      setIsCompleted(true);
      setSnackbar({
        open: true,
        message: "تمرین با موفقیت ثبت شد! 💪",
        severity: "success",
      });
    } catch (err) {
      console.error("Error logging exercise:", err);
      console.error("Error response:", err.response?.data);

      setSnackbar({
        open: true,
        message: err.response?.data?.detail || "خطا در ثبت تمرین",
        severity: "error",
      });
    }
  };

  const handleSnackbarClose = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate("/exercises")}
          sx={{ mb: 2 }}
        >
          بازگشت
        </Button>
        <Skeleton
          variant="rectangular"
          height={400}
          sx={{ mb: 2, borderRadius: 2 }}
        />
        <Skeleton variant="text" height={60} />
        <Skeleton variant="text" height={40} />
        <Skeleton variant="rectangular" height={200} sx={{ mt: 2 }} />
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate("/exercises")}
          variant="outlined"
        >
          بازگشت به لیست تمرینات
        </Button>
      </Container>
    );
  }

  if (!exercise) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="warning">تمرین مورد نظر یافت نشد</Alert>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate("/exercises")}
          sx={{ mt: 2 }}
          variant="outlined"
        >
          بازگشت به لیست تمرینات
        </Button>
      </Container>
    );
  }

  const difficultyInfo = getDifficultyInfo(exercise.difficulty);
  const benefitsArray = parseToStringArray(exercise.benefits);
  const precautionsArray = parseToStringArray(exercise.precautions);
  const instructionsArray = parseToStringArray(exercise.instructions);

  const durationInMinutes = Math.ceil(exercise.estimated_duration / 60);

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f5f5f5", pt: 2 }}>
      {/* Header Section - با margin و padding اصلاح شده */}
      <Container maxWidth="lg" sx={{ mb: 3 }}>
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Button
            startIcon={<ArrowBack />}
            onClick={() => navigate("/exercises")}
            sx={{
              mb: 3,
              color: "primary.main",
              "&:hover": { bgcolor: "rgba(0,0,0,0.04)" },
            }}
          >
            بازگشت به لیست تمرینات
          </Button>

          <Paper
            elevation={3}
            sx={{
              background: MS_GRADIENTS.hero,
              borderRadius: 3,
              p: 4,
              position: "relative",
              overflow: "hidden",
            }}
          >
            <Grid container spacing={4} alignItems="center">
              <Grid item xs={12} md={8}>
                <Typography
                  variant="h3"
                  component="h1"
                  sx={{ color: "white", fontWeight: "bold", mb: 2 }}
                >
                  {exercise.title}
                </Typography>

                <Box sx={{ display: "flex", gap: 2, mb: 3, flexWrap: "wrap" }}>
                  <Chip
                    icon={<FitnessCenter />}
                    label={exercise.category?.name || "دسته‌بندی نشده"}
                    sx={{ bgcolor: "rgba(255,255,255,0.2)", color: "white" }}
                  />
                  <Chip
                    label={`${difficultyInfo.icon} ${exercise.difficulty_display}`}
                    sx={{
                      bgcolor: difficultyInfo.color,
                      color: "white",
                      fontWeight: "bold",
                    }}
                  />
                  <Chip
                    icon={<Timer />}
                    label={`${durationInMinutes} دقیقه`}
                    sx={{ bgcolor: "rgba(255,255,255,0.2)", color: "white" }}
                  />
                  {exercise.calories_burned > 0 && (
                    <Chip
                      icon={<LocalFireDepartment />}
                      label={`${exercise.calories_burned} کالری`}
                      sx={{ bgcolor: "rgba(255,255,255,0.2)", color: "white" }}
                    />
                  )}
                  {exercise.is_featured && (
                    <Chip
                      icon={<EmojiEvents />}
                      label="ویژه"
                      sx={{ bgcolor: "#ffd700", color: "#333" }}
                    />
                  )}
                </Box>

                <Typography
                  variant="body1"
                  sx={{ color: "rgba(255,255,255,0.9)" }}
                >
                  {exercise.description}
                </Typography>
              </Grid>

              <Grid item xs={12} md={4}>
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.2, duration: 0.5 }}
                >
                  <Button
                    variant="contained"
                    size="large"
                    fullWidth
                    startIcon={
                      isCompleted ? <CheckCircle /> : <PlayCircleOutline />
                    }
                    onClick={handleComplete}
                    disabled={isCompleted}
                    sx={{
                      bgcolor: isCompleted ? "#4caf50" : "white",
                      color: isCompleted ? "white" : "primary.main",
                      py: 2,
                      fontSize: "1.1rem",
                      fontWeight: "bold",
                      boxShadow: 3,
                      "&:hover": {
                        bgcolor: isCompleted
                          ? "#4caf50"
                          : "rgba(255,255,255,0.9)",
                        boxShadow: 6,
                      },
                    }}
                  >
                    {isCompleted ? "انجام شده ✓" : "ثبت انجام تمرین"}
                  </Button>
                </motion.div>
              </Grid>
            </Grid>
          </Paper>
        </motion.div>
      </Container>

      {/* Main Content */}
      <Container maxWidth="lg" sx={{ pb: 4 }}>
        <Grid container spacing={3}>
          {/* تصویر اصلی */}
          {exercise.main_image && (
            <Grid item xs={12} md={8}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <Paper elevation={3} sx={{ p: 2, borderRadius: 3 }}>
                  <Box
                    component="img"
                    src={exercise.main_image}
                    alt={exercise.title}
                    sx={{
                      width: "100%",
                      height: "auto",
                      maxHeight: 400,
                      objectFit: "cover",
                      borderRadius: 2,
                    }}
                    onError={(e) => {
                      e.target.style.display = "none";
                    }}
                  />
                </Paper>
              </motion.div>
            </Grid>
          )}

          {/* اطلاعات کناری */}
          <Grid item xs={12} md={exercise.main_image ? 4 : 12}>
            <Paper elevation={3} sx={{ p: 3, borderRadius: 3 }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: "bold" }}>
                عضلات درگیر
              </Typography>

              {exercise.muscle_groups && exercise.muscle_groups.length > 0 ? (
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mb: 3 }}>
                  {exercise.muscle_groups.map((muscle) => (
                    <Chip
                      key={muscle.id || muscle.name}
                      label={muscle.name}
                      color="primary"
                      variant="outlined"
                    />
                  ))}
                </Box>
              ) : (
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 3 }}
                >
                  اطلاعاتی موجود نیست
                </Typography>
              )}

              {benefitsArray.length > 0 && (
                <>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="h6" sx={{ mb: 1, fontWeight: "bold" }}>
                    مزایا
                  </Typography>
                  <List dense>
                    {benefitsArray.map((item, idx) => (
                      <ListItem key={idx}>
                        <ListItemIcon sx={{ minWidth: 32 }}>
                          <CheckCircle fontSize="small" color="success" />
                        </ListItemIcon>
                        <ListItemText primary={item} />
                      </ListItem>
                    ))}
                  </List>
                </>
              )}

              {precautionsArray.length > 0 && (
                <>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="h6" sx={{ mb: 1, fontWeight: "bold" }}>
                    هشدارها
                  </Typography>
                  <List dense>
                    {precautionsArray.map((item, idx) => (
                      <ListItem key={idx}>
                        <ListItemIcon sx={{ minWidth: 32 }}>
                          <Warning fontSize="small" color="error" />
                        </ListItemIcon>
                        <ListItemText primary={item} />
                      </ListItem>
                    ))}
                  </List>
                </>
              )}
            </Paper>
          </Grid>
        </Grid>

        {/* تب‌های جزئیات */}
        <Box sx={{ mt: 4 }}>
          <Paper elevation={3} sx={{ borderRadius: 3 }}>
            <Tabs
              value={activeTab}
              onChange={handleTabChange}
              indicatorColor="primary"
              textColor="primary"
              variant="scrollable"
              scrollButtons="auto"
              allowScrollButtonsMobile
              sx={{ borderBottom: 1, borderColor: "divider" }}
            >
              <Tab icon={<SportsGymnastics />} label="دستورالعمل حرکت" />
              <Tab icon={<Info />} label="نکات مهم" />
              <Tab icon={<FitnessCenter />} label="عضلات هدف" />
            </Tabs>

            <TabPanel value={activeTab} index={0}>
              {instructionsArray.length > 0 ? (
                <Stepper orientation="vertical" nonLinear>
                  {instructionsArray.map((step, index) => (
                    <Step key={index} active>
                      <StepLabel>{`گام ${index + 1}`}</StepLabel>
                      <StepContent>
                        <Typography variant="body1">{step}</Typography>
                      </StepContent>
                    </Step>
                  ))}
                </Stepper>
              ) : (
                <Typography color="text.secondary">
                  دستورالعملی برای این تمرین ثبت نشده است.
                </Typography>
              )}
            </TabPanel>

            <TabPanel value={activeTab} index={1}>
              {precautionsArray.length > 0 ? (
                <List dense>
                  {precautionsArray.map((item, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        <Warning color="error" />
                      </ListItemIcon>
                      <ListItemText primary={item} />
                    </ListItem>
                  ))}
                </List>
              ) : (
                <Typography color="text.secondary">
                  موردی ثبت نشده است.
                </Typography>
              )}
            </TabPanel>

            <TabPanel value={activeTab} index={2}>
              {exercise.muscle_groups && exercise.muscle_groups.length > 0 ? (
                <Box>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    این حرکت عضلات زیر را درگیر می‌کند:
                  </Typography>
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                    {exercise.muscle_groups.map((muscle) => (
                      <Chip
                        key={muscle.id || muscle.name}
                        label={muscle.name}
                        color="primary"
                        variant="outlined"
                      />
                    ))}
                  </Box>
                </Box>
              ) : (
                <Typography color="text.secondary">
                  اطلاعاتی درباره عضلات هدف موجود نیست.
                </Typography>
              )}
            </TabPanel>
          </Paper>
        </Box>

        {/* نمایش ویدیو */}
        {exercise.video_embed_code && (
          <Box sx={{ mt: 6 }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: "bold" }}>
              ویدیو آموزشی
            </Typography>
            <Box
              sx={{
                position: "relative",
                paddingTop: "56.25%",
                borderRadius: 2,
                overflow: "hidden",
                boxShadow: 3,
              }}
            >
              <div
                dangerouslySetInnerHTML={{
                  __html: parseEmbedCode(exercise.video_embed_code),
                }}
              />
            </Box>
          </Box>
        )}
      </Container>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleSnackbarClose}
        message={snackbar.message}
      />
    </Box>
  );
};

export default ExerciseDetail;
