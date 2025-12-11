import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Paper,
  Box,
  Typography,
  Stack,
  CircularProgress,
  Skeleton,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import LocalFireDepartmentIcon from "@mui/icons-material/LocalFireDepartment";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import { useAuth } from "../../../Contexts/AuthContext";
import { therapyService } from "../../../Services/therapyservices";
import { MS_COLORS, MS_GRADIENTS } from "../../../utils/Constant";

const HeroSection = () => {
  const { user } = useAuth();

  const [stats, setStats] = useState({
    streak: 0,
    completedTests: 0,
    lastActivity: "در حال بارگذاری...",
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    fetchUserStats();
  }, []);

  const fetchUserStats = async () => {
    try {
      setStats((prev) => ({ ...prev, isLoading: true, error: null }));

      // ✅ دریافت تاریخچه کاربر
      const historyResponse = await therapyService.getUserHistory();
      const userHistory = historyResponse?.data || [];

      // ✅ دریافت آمار کلی
      const statsResponse = await therapyService.getUserStatistics();
      const statistics = statsResponse?.data || {};

      // محاسبه streak از تاریخچه
      const streak = calculateStreak(userHistory);

      // استفاده از آمار backend برای تعداد تست‌های کامل شده
      const completedTests = statistics.completed || 0;

      // محاسبه آخرین فعالیت
      const lastActivity = calculateLastActivity(userHistory);

      setStats({
        streak,
        completedTests,
        lastActivity,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      console.error("Error fetching user stats:", error);
      setStats({
        streak: 0,
        completedTests: 0,
        lastActivity: "بدون فعالیت",
        isLoading: false,
        error: "خطا در دریافت اطلاعات",
      });
    }
  };

  const calculateStreak = (responses) => {
    if (!responses || responses.length === 0) return 0;

    // فیلتر کردن فقط پاسخ‌های completed
    const completedResponses = responses.filter(
      (r) => r.is_completed || r.status === "completed"
    );

    if (completedResponses.length === 0) return 0;

    // استخراج تاریخ‌ها
    const dates = completedResponses
      .map((r) => new Date(r.completed_at || r.started_at))
      .sort((a, b) => b - a);

    // حذف تاریخ‌های تکراری (فقط روز مهم است)
    const uniqueDays = new Set();
    dates.forEach((date) => {
      const key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
      uniqueDays.add(key);
    });

    const daysArray = Array.from(uniqueDays)
      .map((d) => {
        const [y, m, day] = d.split("-");
        return new Date(parseInt(y), parseInt(m), parseInt(day));
      })
      .sort((a, b) => b - a);

    // محاسبه streak
    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    for (let i = 0; i < daysArray.length; i++) {
      const expectedDate = new Date(currentDate);
      expectedDate.setDate(expectedDate.getDate() - i);
      expectedDate.setHours(0, 0, 0, 0);

      const actualDate = new Date(daysArray[i]);
      actualDate.setHours(0, 0, 0, 0);

      if (expectedDate.getTime() === actualDate.getTime()) {
        streak++;
      } else {
        break;
      }
    }

    return streak;
  };

  const calculateLastActivity = (responses) => {
    if (!responses || responses.length === 0) return "اولین بار است";

    // responses از backend به صورت نزولی مرتب شده
    // پس اولین آیتم جدیدترین است
    const latestResponse = responses[0];

    if (!latestResponse) return "اولین بار است";

    const lastDate = new Date(latestResponse.started_at);
    const now = new Date();
    const diff = now - lastDate;

    const diffMin = Math.floor(diff / 60000);
    const diffHour = Math.floor(diff / 3600000);
    const diffDay = Math.floor(diff / 86400000);

    if (diffMin < 1) return "همین الان";
    if (diffMin < 60) return `${diffMin} دقیقه پیش`;
    if (diffHour < 24) return `${diffHour} ساعت پیش`;
    if (diffDay === 0) return "امروز";
    if (diffDay === 1) return "دیروز";
    if (diffDay < 7) return `${diffDay} روز پیش`;
    if (diffDay < 30) return `${Math.floor(diffDay / 7)} هفته پیش`;

    return `${Math.floor(diffDay / 30)} ماه پیش`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2.5, sm: 3, md: 4 },
          mb: 3,
          background: MS_GRADIENTS.mental,
          borderRadius: 3,
          border: "1px solid",
          borderColor: "divider",
          position: "relative",
        }}
      >
        {/* آیکون تزئینی بالا */}
        <Box
          sx={{
            position: "absolute",
            top: -15,
            left: "50%",
            transform: "translateX(-50%)",
            px: 2,
          }}
        >
          <Typography fontSize="1.5rem">👋</Typography>
        </Box>

        {/* محتوای اصلی */}
        <Stack spacing={2} alignItems="center">
          {/* پیام خوش‌آمدگویی */}
          <Typography
            variant="h6"
            fontWeight="600"
            color="#fff"
            textAlign="center"
            sx={{ mt: 1 }}
          >
            سلام {user?.firstName || user?.first_name || "کاربر عزیز"}
          </Typography>

          <Typography variant="body2" color="#fff" textAlign="center">
            وضعیت فعالیت شما در یک نگاه
          </Typography>

          {/* آمار در یک ردیف */}
          <Stack
            direction="row"
            spacing={{ xs: 2, sm: 4 }}
            divider={
              <Box
                sx={{
                  width: 1,
                  height: 40,
                  bgcolor: "divider",
                }}
              />
            }
            sx={{ mt: 3, mb: 1 }}
          >
            {/* Streak */}
            <Stack alignItems="center" spacing={0.5}>
              {stats.isLoading ? (
                <Skeleton variant="circular" width={40} height={40} />
              ) : (
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 40,
                    height: 40,
                  }}
                >
                  <Typography
                    variant="h4"
                    fontWeight="bold"
                    color={stats.streak > 0 ? "#fff" : MS_COLORS.secondary}
                    sx={{ fontSize: { xs: "1.8rem", sm: "2rem" } }}
                  >
                    {stats.streak}
                  </Typography>
                </Box>
              )}
              <Stack direction="row" alignItems="center" spacing={0.5}>
                <LocalFireDepartmentIcon
                  sx={{
                    fontSize: 16,
                    color: stats.streak > 0 ? "#fff" : "text.disabled",
                  }}
                />
                <Typography variant="caption" color="#fff" fontWeight="500">
                  روز متوالی
                </Typography>
              </Stack>
            </Stack>

            {/* تست‌های کامل شده */}
            <Stack alignItems="center" spacing={0.5}>
              {stats.isLoading ? (
                <Skeleton variant="circular" width={40} height={40} />
              ) : (
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 40,
                    height: 40,
                  }}
                >
                  <Typography
                    variant="h4"
                    fontWeight="bold"
                    color="success.main"
                    sx={{ fontSize: { xs: "1.8rem", sm: "2rem" } }}
                  >
                    {stats.completedTests}
                  </Typography>
                </Box>
              )}
              <Stack direction="row" alignItems="center" spacing={0.5}>
                <TrendingUpIcon
                  sx={{
                    fontSize: 16,
                    color: "success.main",
                  }}
                />
                <Typography variant="caption" color="#fff" fontWeight="500">
                  تست کامل
                </Typography>
              </Stack>
            </Stack>

            {/* آخرین فعالیت */}
            <Stack alignItems="center" spacing={0.5}>
              {stats.isLoading ? (
                <Skeleton variant="text" width={80} height={40} />
              ) : (
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    minWidth: 80,
                    height: 40,
                  }}
                >
                  <Typography
                    variant="body2"
                    fontWeight="600"
                    color={MS_COLORS.secondary}
                    textAlign="center"
                  >
                    {stats.lastActivity}
                  </Typography>
                </Box>
              )}
              <Typography variant="caption" color="#fff" fontWeight="500">
                آخرین فعالیت
              </Typography>
            </Stack>
          </Stack>

          {/* نشانگر بارگذاری */}
          {stats.isLoading && (
            <Box
              sx={{
                position: "absolute",
                top: 8,
                right: 8,
              }}
            >
              <CircularProgress size={20} color="primary" />
            </Box>
          )}

          {/* پیام تشویقی */}
          {!stats.isLoading && stats.streak > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
            >
              <Box
                sx={{
                  mt: 2,
                  px: 2,
                  py: 1,
                  borderRadius: 2,
                  bgcolor:
                    stats.streak >= 7
                      ? MS_COLORS.primaryBg
                      : MS_COLORS.secondaryBg,
                  display: "inline-block",
                }}
              >
                <Typography
                  variant="caption"
                  color={
                    stats.streak >= 7 ? MS_COLORS.primary : MS_COLORS.secondary
                  }
                  fontWeight="600"
                >
                  {stats.streak >= 7
                    ? "🔥 عالی! در مسیر درست هستید"
                    : "👍 ادامه دهید، دارید پیشرفت می‌کنید"}
                </Typography>
              </Box>
            </motion.div>
          )}
        </Stack>
      </Paper>
    </motion.div>
  );
};

export default HeroSection;
