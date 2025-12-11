// components/DailyLog.jsx
import { useState } from "react";
import {
  Box,
  TextField,
  Slider,
  Typography,
  Button,
  FormControlLabel,
  Checkbox,
  Card,
  CardContent,
  Chip,
  Paper,
  Grow,
  Alert,
  Snackbar,
  InputAdornment,
} from "@mui/material";
import {
  Warning,
  NightsStay,
  Save,
  Assessment,
  History,
} from "@mui/icons-material";
import api from "../../Services/api";
import { useNavigate } from "react-router-dom";
import { MS_COLORS } from "../../utils/Constant";

export default function DailyLog() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    mood: "",
    activity_level_score: 5,
    activity_note: "",
    fatigue_level: 5,
    had_seizure: false,
    seizure_duration: "",
    sleep_quality: 5,
    cognitive_thoughts_when_tired: "",
    practical_exercises_done: "",
    planning_notes: "",
  });
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const MOOD_OPTIONS = [
    { value: "very_good", icon: "همیشه", color: "#4CAF50" },
    { value: "good", icon: "بیشتر اوقات", color: "#8BC34A" },
    { value: "medium", icon: "گاهی اوقات", color: "#FFC107" },
    { value: "bad", icon: "به ندرت", color: "#FF9800" },
    { value: "very_bad", icon: "هرگز", color: "#F44336" },
  ];

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    const patientId = localStorage.getItem("patient_id");

    if (!patientId) {
      setSnackbar({
        open: true,
        message: "شناسه بیمار پیدا نشد",
        severity: "error",
      });
      return;
    }

    if (!formData.mood) {
      setSnackbar({
        open: true,
        message: "لطفاً خلق‌وخو را انتخاب کنید",
        severity: "warning",
      });
      return;
    }

    try {
      // تاریخ امروز به صورت اتوماتیک
      const today = new Date().toISOString().split("T")[0];

      const payload = {
        ...formData,
        log_date: today,
        patient: Number(patientId),
      };

      await api.post("/daily_logs/", payload);
      setSnackbar({
        open: true,
        message: "✅ گزارش امروز ثبت شد",
        severity: "success",
      });

      setTimeout(() => {
        window.location.href = "/";
      }, 1500);
    } catch (err) {
      console.error("خطا:", err.response?.data || err.message);
      setSnackbar({
        open: true,
        message: "خطا در ثبت گزارش",
        severity: "error",
      });
    }
  };

  const getSliderColor = (value, type) => {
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

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #F5F7FA 0%, #E8ECF3 100%)",
        py: 3,
        px: { xs: 2, md: 3 },
      }}
    >
      {/* Header با دکمه نمایش گزارش‌ها */}
      <Box sx={{ maxWidth: 600, mx: "auto", mb: 3 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Typography
            variant="h5"
            sx={{
              color: MS_COLORS.primary,
              fontWeight: 600,
            }}
          >
            گزارش روزانه
          </Typography>

          {/* دکمه نمایش گزارش‌های قبلی */}
          <Button
            variant="outlined"
            startIcon={<Assessment />}
            onClick={() => navigate("/daily-logs-history")}
            sx={{
              borderColor: MS_COLORS.primary,
              color: MS_COLORS.primary,
              borderRadius: 2,
              textTransform: "none",
              fontSize: "0.85rem",
              "&:hover": {
                borderColor: MS_COLORS.secondary,
                bgcolor: `${MS_COLORS.primary}08`,
              },
            }}
          >
            گزارش‌های من
          </Button>
        </Box>
      </Box>

      <Box sx={{ maxWidth: 600, mx: "auto" }}>
        {/* Mood Section - کوچک و ساده */}
        <Card sx={{ mb: 2, borderRadius: 2, boxShadow: 1 }}>
          <CardContent sx={{ py: 2, px: { xs: 1, sm: 2 } }}>
            <Typography
              variant="body2"
              sx={{
                mb: 1.5,
                color: "#666",
                textAlign: "center",
              }}
            >
              امروز چه حسی دارید؟
            </Typography>

            <Box
              sx={{
                display: "grid",
                // ✅ در موبایل 3 تا در هر ردیف، در دسکتاپ 5 تا
                gridTemplateColumns: {
                  xs: "repeat(3, 1fr)",
                  sm: "repeat(5, 1fr)",
                },
                gap: { xs: 1, sm: 1.5 },
                justifyItems: "center",
                maxWidth: { xs: 280, sm: 400 },
                mx: "auto",
              }}
            >
              {MOOD_OPTIONS.map((option) => (
                <Paper
                  key={option.value}
                  onClick={() => handleChange("mood", option.value)}
                  sx={{
                    py: { xs: 1, sm: 1.2 },
                    px: { xs: 0.5, sm: 1 },
                    cursor: "pointer",
                    borderRadius: 1.5,
                    width: "100%",
                    maxWidth: 75,
                    textAlign: "center",
                    border:
                      formData.mood === option.value
                        ? `2px solid ${option.color}`
                        : "2px solid #f0f0f0",
                    bgcolor:
                      formData.mood === option.value
                        ? `${option.color}15`
                        : "white",
                    transition: "all 0.2s",
                    "&:hover": {
                      transform: "scale(1.05)",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                    },
                    "&:active": {
                      transform: "scale(0.95)",
                    },
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: { xs: 11, sm: 13 },
                      fontWeight: formData.mood === option.value ? 600 : 400,
                      color:
                        formData.mood === option.value
                          ? option.color
                          : MS_COLORS.secondaryLight,
                      lineHeight: 1.3,
                    }}
                  >
                    {option.icon}
                  </Typography>
                </Paper>
              ))}
            </Box>
          </CardContent>
        </Card>

        {/* Activity & Fatigue - فشرده */}
        <Card sx={{ mb: 2, borderRadius: 2, boxShadow: 1 }}>
          <CardContent sx={{ py: 2 }}>
            {/* Activity Level */}
            <Box sx={{ mb: 2 }}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 0.5,
                }}
              >
                <Typography variant="body2" sx={{ color: "#666" }}>
                  سطح فعالیت
                </Typography>
                <Chip
                  label={formData.activity_level_score}
                  size="small"
                  sx={{
                    height: 20,
                    bgcolor: getSliderColor(
                      formData.activity_level_score,
                      "activity"
                    ),
                    color: "white",
                    fontSize: "0.75rem",
                  }}
                />
              </Box>
              <Slider
                value={formData.activity_level_score}
                onChange={(e, val) => handleChange("activity_level_score", val)}
                min={1}
                max={10}
                size="small"
                sx={{
                  color: getSliderColor(
                    formData.activity_level_score,
                    "activity"
                  ),
                  "& .MuiSlider-thumb": {
                    width: 16,
                    height: 16,
                  },
                }}
              />
            </Box>

            {/* Fatigue Level */}
            <Box sx={{ mb: 2 }}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 0.5,
                }}
              >
                <Typography variant="body2" sx={{ color: "#666" }}>
                  میزان خستگی
                </Typography>
                <Chip
                  label={formData.fatigue_level}
                  size="small"
                  sx={{
                    height: 20,
                    bgcolor: getSliderColor(formData.fatigue_level, "fatigue"),
                    color: "white",
                    fontSize: "0.75rem",
                  }}
                />
              </Box>
              <Slider
                value={formData.fatigue_level}
                onChange={(e, val) => handleChange("fatigue_level", val)}
                min={1}
                max={10}
                size="small"
                sx={{
                  color: getSliderColor(formData.fatigue_level, "fatigue"),
                  "& .MuiSlider-thumb": {
                    width: 16,
                    height: 16,
                  },
                }}
              />
            </Box>

            {/* Activity Note */}
            <TextField
              size="small"
              multiline
              fullWidth
              rows={2}
              placeholder="توضیحات فعالیت (اختیاری)"
              value={formData.activity_note}
              onChange={(e) => handleChange("activity_note", e.target.value)}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: 1.5,
                  fontSize: "0.85rem",
                },
              }}
            />
          </CardContent>
        </Card>

        {/* Sleep Quality */}
        <Card sx={{ mb: 2, borderRadius: 2, boxShadow: 1 }}>
          <CardContent sx={{ py: 2 }}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 0.5,
              }}
            >
              <Typography
                variant="body2"
                sx={{
                  color: "#666",
                  display: "flex",
                  alignItems: "center",
                  gap: 0.5,
                }}
              >
                <NightsStay sx={{ fontSize: 16 }} />
                کیفیت خواب دیشب
              </Typography>
              <Chip
                label={formData.sleep_quality}
                size="small"
                sx={{
                  height: 20,
                  bgcolor: getSliderColor(formData.sleep_quality, "sleep"),
                  color: "white",
                  fontSize: "0.75rem",
                }}
              />
            </Box>
            <Slider
              value={formData.sleep_quality}
              onChange={(e, val) => handleChange("sleep_quality", val)}
              min={1}
              max={10}
              size="small"
              sx={{
                color: getSliderColor(formData.sleep_quality, "sleep"),
                "& .MuiSlider-thumb": {
                  width: 16,
                  height: 16,
                },
              }}
            />
          </CardContent>
        </Card>

        {/* Seizure Section - خیلی ساده */}
        <Card sx={{ mb: 2, borderRadius: 2, boxShadow: 1 }}>
          <CardContent sx={{ py: 1.5 }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.had_seizure}
                    onChange={(e) =>
                      handleChange("had_seizure", e.target.checked)
                    }
                    size="small"
                    sx={{
                      color: "#FF9800",
                      "&.Mui-checked": {
                        color: "#FF9800",
                      },
                    }}
                  />
                }
                label={
                  <Typography
                    variant="body2"
                    sx={{
                      color: "#666",
                      display: "flex",
                      alignItems: "center",
                      gap: 0.5,
                    }}
                  >
                    <Warning sx={{ fontSize: 16 }} />
                    تشنج داشتم
                  </Typography>
                }
              />

              {formData.had_seizure && (
                <Grow in>
                  <TextField
                    size="small"
                    type="number"
                    placeholder="مدت"
                    value={formData.seizure_duration}
                    onChange={(e) =>
                      handleChange("seizure_duration", e.target.value)
                    }
                    sx={{
                      width: 100,
                      "& .MuiOutlinedInput-root": {
                        borderRadius: 1.5,
                        fontSize: "0.85rem",
                      },
                    }}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">دقیقه</InputAdornment>
                      ),
                    }}
                  />
                </Grow>
              )}
            </Box>
          </CardContent>
        </Card>

        {/* Notes Section - اختیاری و مینیمال */}
        <Card sx={{ mb: 3, borderRadius: 2, boxShadow: 1 }}>
          <CardContent sx={{ py: 2 }}>
            <Typography variant="body2" sx={{ mb: 1.5, color: "#666" }}>
              یادداشت‌های اختیاری
            </Typography>

            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              <TextField
                size="small"
                multiline
                fullWidth
                rows={2}
                placeholder="افکار هنگام خستگی..."
                value={formData.cognitive_thoughts_when_tired}
                onChange={(e) =>
                  handleChange("cognitive_thoughts_when_tired", e.target.value)
                }
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 1.5,
                    fontSize: "0.85rem",
                  },
                }}
              />

              <TextField
                size="small"
                multiline
                fullWidth
                rows={2}
                placeholder="تمرینات انجام شده..."
                value={formData.practical_exercises_done}
                onChange={(e) =>
                  handleChange("practical_exercises_done", e.target.value)
                }
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 1.5,
                    fontSize: "0.85rem",
                  },
                }}
              />

              <TextField
                size="small"
                multiline
                fullWidth
                rows={2}
                placeholder="برنامه‌ریزی برای فردا..."
                value={formData.planning_notes}
                onChange={(e) => handleChange("planning_notes", e.target.value)}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 1.5,
                    fontSize: "0.85rem",
                  },
                }}
              />
            </Box>
          </CardContent>
        </Card>

        {/* Submit Button - مینیمال */}
        <Box textAlign="center">
          <Button
            variant="contained"
            onClick={handleSubmit}
            startIcon={<Save sx={{ fontSize: 18 }} />}
            sx={{
              px: 4,
              py: 1,
              fontSize: "0.9rem",
              borderRadius: 2,
              bgcolor: MS_COLORS.secondary,
              boxShadow: "none",
              textTransform: "none",
              "&:hover": {
                bgcolor: MS_COLORS.secondaryLight,
                boxShadow: "0 4px 12px rgba(102,126,234,0.25)",
              },
            }}
          >
            ثبت گزارش
          </Button>
        </Box>
      </Box>

      {/* Snackbar پیام‌ها */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity={snackbar.severity}
          variant="filled"
          sx={{ borderRadius: 2 }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
