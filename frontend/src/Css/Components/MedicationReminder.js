// components/MedicationReminder.jsx
// ═══════════════════════════════════════════════════════════════
// بخش ۱: Import ها، State ها و توابع کمکی
// ═══════════════════════════════════════════════════════════════

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Card,
  Typography,
  Button,
  Chip,
  CircularProgress,
  List,
  ListItem,
  Avatar,
  IconButton,
  Tooltip,
} from "@mui/material";

import {
  ArrowForward,
  MedicalServices,
  Medication,
  AccessTime,
  Schedule,
  Notifications,
  ErrorOutline,
  CheckCircle,
  Refresh,
  NotificationsActive,
} from "@mui/icons-material";
import { MS_GRADIENTS } from "../../utils/Constant";
import medicationService from "../../Services/medicationServices";

const MedicationReminder = () => {
  // ═══════════════════════════════════════════════════════════
  // State ها
  // ═══════════════════════════════════════════════════════════
  const [medications, setMedications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // ═══════════════════════════════════════════════════════════
  // دریافت داده‌ها از API
  // ═══════════════════════════════════════════════════════════
  useEffect(() => {
    fetchMedications();
  }, []);

  const fetchMedications = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await medicationService.getAll();

      // استخراج صحیح آرایه داروها از پاسخ paginated
      let medsArray = [];

      if (Array.isArray(response)) {
        medsArray = response;
      } else if (response?.results && Array.isArray(response.results)) {
        medsArray = response.results;
      } else if (response?.data && Array.isArray(response.data)) {
        medsArray = response.data;
      } else if (
        response?.data?.results &&
        Array.isArray(response.data.results)
      ) {
        medsArray = response.data.results;
      } else {
        console.warn("Unexpected response structure:", response);
        medsArray = [];
      }

      // فیلتر داروهای فعال
      const activeMeds = medsArray.filter((med) => med.is_active);

      // مرتب‌سازی بر اساس next_dose
      const sortedMeds = activeMeds.sort((a, b) => {
        if (!a.next_dose) return 1;
        if (!b.next_dose) return -1;
        return new Date(a.next_dose) - new Date(b.next_dose);
      });

      setMedications(sortedMeds.slice(0, 5));
    } catch (err) {
      console.error("Error fetching medications:", err);
      setError("خطا در دریافت لیست داروها");
    } finally {
      setLoading(false);
    }
  };

  // ═══════════════════════════════════════════════════════════
  // محاسبه زمان دوز بعدی
  // ═══════════════════════════════════════════════════════════
  const calculateNextDose = (med) => {
    // اگر next_dose از API موجود بود، از آن استفاده کن
    if (med.next_dose) {
      return new Date(med.next_dose);
    }

    // در غیر این صورت، محاسبه بر اساس times_per_day
    if (med.times_per_day && med.times_per_day.length > 0) {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

      // مرتب‌سازی زمان‌ها
      const sortedTimes = [...med.times_per_day].sort();

      // پیدا کردن نزدیک‌ترین زمان مصرف
      for (const timeStr of sortedTimes) {
        const [hours, minutes, seconds] = timeStr.split(":").map(Number);
        const doseTime = new Date(today);
        doseTime.setHours(hours, minutes, seconds || 0);

        if (doseTime > now) {
          return doseTime;
        }
      }

      // اگر همه زمان‌های امروز گذشته، اولین زمان فردا
      const [hours, minutes, seconds] = sortedTimes[0].split(":").map(Number);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(hours, minutes, seconds || 0);
      return tomorrow;
    }

    return null;
  };

  // ═══════════════════════════════════════════════════════════
  // تعیین وضعیت زمانی دارو
  // ═══════════════════════════════════════════════════════════
  const getTimeStatus = (med) => {
    const nextDose = calculateNextDose(med);

    if (!nextDose) {
      return {
        color: "#9E9E9E",
        bgcolor: "#F5F5F5",
        text: "زمان نامشخص",
        icon: <Schedule sx={{ fontSize: 18 }} />,
        nextDoseTime: null,
      };
    }

    // اگر امروز مصرف شده
    if (med.taken_today) {
      return {
        color: "#4CAF50",
        bgcolor: "#E8F5E9",
        text: "امروز مصرف شده ✓",
        icon: <CheckCircle sx={{ fontSize: 18 }} />,
        nextDoseTime: nextDose,
      };
    }

    const now = new Date();
    const diffMs = nextDose - now;
    const diffMinutes = diffMs / (1000 * 60);
    const diffHours = diffMs / (1000 * 60 * 60);

    if (diffMs < 0) {
      // عقب افتاده
      const overdueMinutes = Math.abs(diffMinutes);
      const overdueHours = Math.abs(diffHours);

      let overdueText = "عقب افتاده";
      if (overdueHours >= 24) {
        overdueText = `${Math.floor(overdueHours / 24)} روز عقب افتاده`;
      } else if (overdueHours >= 1) {
        overdueText = `${Math.floor(overdueHours)} ساعت عقب افتاده`;
      } else {
        overdueText = `${Math.floor(overdueMinutes)} دقیقه عقب افتاده`;
      }

      return {
        color: "#F44336",
        bgcolor: "#FFEBEE",
        text: overdueText,
        icon: <ErrorOutline sx={{ fontSize: 18 }} />,
        nextDoseTime: nextDose,
        urgent: true,
      };
    } else if (diffMinutes < 30) {
      // کمتر از 30 دقیقه - فوری
      return {
        color: "#FF5722",
        bgcolor: "#FBE9E7",
        text: `${Math.max(1, Math.floor(diffMinutes))} دقیقه دیگر`,
        icon: <NotificationsActive sx={{ fontSize: 18 }} />,
        nextDoseTime: nextDose,
        urgent: true,
      };
    } else if (diffHours < 1) {
      // کمتر از 1 ساعت
      return {
        color: "#FF9800",
        bgcolor: "#FFF3E0",
        text: `${Math.floor(diffMinutes)} دقیقه دیگر`,
        icon: <Notifications sx={{ fontSize: 18 }} />,
        nextDoseTime: nextDose,
      };
    } else if (diffHours < 24) {
      // کمتر از 24 ساعت
      const hours = Math.floor(diffHours);
      const mins = Math.floor((diffHours - hours) * 60);
      return {
        color: "#4CAF50",
        bgcolor: "#E8F5E9",
        text: mins > 0 ? `${hours} ساعت و ${mins} دقیقه` : `${hours} ساعت دیگر`,
        icon: <AccessTime sx={{ fontSize: 18 }} />,
        nextDoseTime: nextDose,
      };
    } else {
      // بیش از 24 ساعت
      const days = Math.floor(diffHours / 24);
      return {
        color: "#2196F3",
        bgcolor: "#E3F2FD",
        text: days === 1 ? "فردا" : `${days} روز دیگر`,
        icon: <Schedule sx={{ fontSize: 18 }} />,
        nextDoseTime: nextDose,
      };
    }
  };

  // ═══════════════════════════════════════════════════════════
  // توابع فرمت‌دهی
  // ═══════════════════════════════════════════════════════════
  const formatTime = (date) => {
    if (!date) return "";
    try {
      const d = date instanceof Date ? date : new Date(date);
      return d.toLocaleTimeString("fa-IR", {
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "";
    }
  };

  const formatDate = (date) => {
    if (!date) return "";
    try {
      const d = date instanceof Date ? date : new Date(date);
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      if (d.toDateString() === today.toDateString()) {
        return "امروز";
      } else if (d.toDateString() === tomorrow.toDateString()) {
        return "فردا";
      } else {
        return d.toLocaleDateString("fa-IR", {
          weekday: "long",
          month: "short",
          day: "numeric",
        });
      }
    } catch {
      return "";
    }
  };

  const getUnitLabel = (unit) => {
    const units = {
      pill: "قرص",
      tablet: "قرص",
      capsule: "کپسول",
      ml: "میلی‌لیتر",
      mg: "میلی‌گرم",
      drop: "قطره",
      injection: "آمپول",
      puff: "پاف",
      patch: "پچ",
    };
    return units[unit] || unit || "عدد";
  };

  const getAvatarColor = (index) => {
    const colors = [
      "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
      "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
      "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
      "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
    ];
    return colors[index % colors.length];
  };

  // ═══════════════════════════════════════════════════════════════
  // بخش ۲: حالت‌های لودینگ، خطا و خالی
  // ═══════════════════════════════════════════════════════════════

  // ─────────────────────────────────────────────────────────────
  // حالت لودینگ
  // ─────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <Card
        sx={{
          height: { xs: "auto", md: 420 },
          borderRadius: 3,
          boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Box sx={{ textAlign: "center" }}>
          <CircularProgress size={40} sx={{ color: "#667eea" }} />
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            در حال دریافت داروها...
          </Typography>
        </Box>
      </Card>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // حالت خطا
  // ─────────────────────────────────────────────────────────────
  if (error) {
    return (
      <Card
        sx={{
          height: { xs: "auto", md: 420 },
          borderRadius: 3,
          boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
          p: 3,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ErrorOutline sx={{ fontSize: 60, color: "#F44336", mb: 2 }} />
        <Typography variant="body1" color="error" gutterBottom>
          {error}
        </Typography>
        <Button
          variant="outlined"
          onClick={fetchMedications}
          startIcon={<Refresh />}
          sx={{ mt: 2, borderRadius: 2 }}
        >
          تلاش مجدد
        </Button>
      </Card>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // حالت خالی (بدون دارو)
  // ─────────────────────────────────────────────────────────────
  if (medications.length === 0) {
    return (
      <Card
        sx={{
          height: { xs: "auto", md: 420 },
          borderRadius: 3,
          boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
          p: 3,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <MedicalServices sx={{ fontSize: 80, color: "#E0E0E0", mb: 2 }} />
        <Typography variant="h6" color="text.secondary" gutterBottom>
          هیچ دارویی ثبت نشده است
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mb: 2, textAlign: "center" }}
        >
          داروهای خود را اضافه کنید تا یادآوری دریافت کنید
        </Typography>
        <Button
          variant="contained"
          onClick={() => navigate("/medications")}
          sx={{
            mt: 1,
            borderRadius: 2,
            px: 3,
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            "&:hover": {
              background: "linear-gradient(135deg, #5a6fd6 0%, #6a4190 100%)",
            },
          }}
        >
          افزودن دارو
        </Button>
      </Card>
    );
  }

  // ═══════════════════════════════════════════════════════════════
  // بخش ۳: نمایش اصلی لیست داروها
  // ═══════════════════════════════════════════════════════════════

  return (
    <Card
      sx={{
        height: { xs: "auto", md: 420 },
        borderRadius: 3,
        boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      {/* ─────────────────────────────────────────────────────────
          Header
      ───────────────────────────────────────────────────────── */}
      <Box
        sx={{
          background:
            MS_GRADIENTS?.primary ||
            "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          p: 2,
          color: "white",
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Avatar
              sx={{
                bgcolor: "rgba(255,255,255,0.2)",
                width: 40,
                height: 40,
              }}
            >
              <Medication />
            </Avatar>
            <Box>
              <Typography variant="h6" fontWeight="bold">
                یادآور دارو
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.9 }}>
                {medications.length} دارو فعال
              </Typography>
            </Box>
          </Box>

          <Tooltip title="بروزرسانی">
            <IconButton
              onClick={fetchMedications}
              sx={{
                color: "white",
                "&:hover": { bgcolor: "rgba(255,255,255,0.1)" },
              }}
            >
              <Refresh />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* ─────────────────────────────────────────────────────────
          لیست داروها
      ───────────────────────────────────────────────────────── */}
      <List
        sx={{
          flex: 1,
          overflow: "auto",
          p: 0,
          "&::-webkit-scrollbar": {
            width: 6,
          },
          "&::-webkit-scrollbar-thumb": {
            bgcolor: "#E0E0E0",
            borderRadius: 3,
          },
        }}
      >
        {medications.map((med, index) => {
          const status = getTimeStatus(med);

          return (
            <ListItem
              key={med.id}
              sx={{
                px: 2,
                py: 1.5,
                borderBottom: "1px solid #F0F0F0",
                "&:last-child": { borderBottom: "none" },
                transition: "background 0.2s",
                "&:hover": { bgcolor: "#FAFAFA" },
                ...(status.urgent && {
                  bgcolor: status.bgcolor,
                  "&:hover": { bgcolor: status.bgcolor },
                }),
              }}
            >
              {/* آواتار دارو */}
              <Avatar
                sx={{
                  background: getAvatarColor(index),
                  width: 44,
                  height: 44,
                  mr: 2,
                  fontSize: 18,
                  fontWeight: "bold",
                }}
              >
                {med.drug_name?.charAt(0)?.toUpperCase() || "D"}
              </Avatar>

              {/* اطلاعات دارو */}
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    mb: 0.5,
                  }}
                >
                  <Typography
                    variant="subtitle1"
                    fontWeight="bold"
                    noWrap
                    sx={{
                      maxWidth: { xs: 120, sm: 180 },
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {med.drug_name}
                  </Typography>

                  {/* نشان‌گر مصرف شده */}
                  {med.taken_today && (
                    <CheckCircle sx={{ fontSize: 16, color: "#4CAF50" }} />
                  )}
                </Box>

                {/* دوز و زمان */}
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    flexWrap: "wrap",
                  }}
                >
                  {/* دوز */}
                  {med.dosage && (
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{
                        bgcolor: "#F5F5F5",
                        px: 1,
                        py: 0.25,
                        borderRadius: 1,
                      }}
                    >
                      {med.dosage} {getUnitLabel(med.unit)}
                    </Typography>
                  )}

                  {/* زمان دوز بعدی */}
                  {status.nextDoseTime && (
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                    >
                      <AccessTime sx={{ fontSize: 14 }} />
                      {formatDate(status.nextDoseTime)} -{" "}
                      {formatTime(status.nextDoseTime)}
                    </Typography>
                  )}
                </Box>
              </Box>

              {/* چیپ وضعیت */}
              <Chip
                icon={status.icon}
                label={status.text}
                size="small"
                sx={{
                  ml: 1,
                  color: status.color,
                  bgcolor: status.bgcolor,
                  fontWeight: 500,
                  fontSize: "0.7rem",
                  height: 28,
                  "& .MuiChip-icon": {
                    color: status.color,
                  },
                  ...(status.urgent && {
                    animation: "pulse 2s infinite",
                    "@keyframes pulse": {
                      "0%, 100%": { opacity: 1 },
                      "50%": { opacity: 0.7 },
                    },
                  }),
                }}
              />
            </ListItem>
          );
        })}
      </List>

      {/* ─────────────────────────────────────────────────────────
          Footer - دکمه مشاهده همه
      ───────────────────────────────────────────────────────── */}
      <Box
        sx={{
          p: 1.5,
          borderTop: "1px solid #F0F0F0",
          bgcolor: "#FAFAFA",
        }}
      >
        <Button
          fullWidth
          variant="text"
          onClick={() => navigate("/medications")}
          endIcon={<ArrowForward sx={{ transform: "rotate(180deg)" }} />}
          sx={{
            color: "#667eea",
            fontWeight: 600,
            py: 1,
            borderRadius: 2,
            "&:hover": {
              bgcolor: "rgba(102, 126, 234, 0.08)",
            },
          }}
        >
          مشاهده همه داروها
        </Button>
      </Box>
    </Card>
  );
};

export default MedicationReminder;
