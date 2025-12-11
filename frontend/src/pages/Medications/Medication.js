import React, { useState, useEffect } from "react";
import {
  Container,
  Box,
  Paper,
  Typography,
  Button,
  TextField,
  Grid,
  Card,
  CardContent,
  CardActions,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControlLabel,
  Switch,
  Tooltip,
  CircularProgress,
  Fab,
  Alert,
  Snackbar,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stack,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Schedule as ScheduleIcon,
  CheckCircle as CheckIcon,
  Search as SearchIcon,
} from "@mui/icons-material";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";

// 🌟 برای تقویم فارسی
import DatePicker, { DateObject } from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";

import api from "../../Services/api";
import { useAuth } from "../../Contexts/AuthContext";
import { useTheme, useMediaQuery } from "@mui/material";
import { MS_GRADIENTS } from "../../utils/Constant";

// کامپوننت کارت دارو
const MedicationCard = ({ medication, onEdit, onDelete, onToggleTaken }) => {
  const theme = useTheme(); // گرفتن theme
  const getNextDoseTime = () => {
    // ✅ اصلاح: استفاده از next_dose به جای next_dose_time
    if (medication.next_dose) {
      const nextDose = new Date(medication.next_dose);
      const now = new Date();

      // محاسبه تفاوت زمانی به میلی‌ثانیه
      const diffMs = nextDose - now;

      // اگر زمان گذشته (منفی)
      if (diffMs < 0) {
        return "زمان مصرف گذشته - لطفاً داروی خود را مصرف کنید";
      }

      // محاسبه ساعت و دقیقه
      const totalMinutes = Math.floor(diffMs / (1000 * 60));
      const hours = Math.floor(totalMinutes / 60);
      const minutes = totalMinutes % 60;

      // نمایش بر اساس زمان باقی‌مانده
      if (hours === 0) {
        return `${minutes} دقیقه دیگر`;
      } else if (hours < 24) {
        if (minutes === 0) {
          return `${hours} ساعت دیگر`;
        }
        return `${hours} ساعت و ${minutes} دقیقه دیگر`;
      } else {
        // برای بیش از 24 ساعت
        const days = Math.floor(hours / 24);
        const remainingHours = hours % 24;

        if (days === 1 && remainingHours === 0) {
          return "فردا";
        } else if (days === 1) {
          return `فردا (${remainingHours} ساعت دیگر)`;
        } else {
          return `${days} روز دیگر`;
        }
      }
    }

    // ✅ اگر taken_today هست، پیام مناسب نشان بده
    if (medication.taken_today) {
      return "امروز مصرف شده ✓";
    }

    // اگر next_dose وجود نداشت
    if (!medication.times_per_day || medication.times_per_day.length === 0) {
      if (medication.frequency_hours) {
        return `هر ${medication.frequency_hours} ساعت`;
      }
      return "زمان مصرف تنظیم نشده";
    }

    return "در حال محاسبه...";
  };

  const getNextDoseColor = () => {
    // ✅ اصلاح: استفاده از next_dose
    if (!medication.next_dose) return "inherit";

    const nextDose = new Date(medication.next_dose);
    const now = new Date();
    const diffHours = (nextDose - now) / (1000 * 60 * 60);

    if (diffHours < 0) return "#ff6b6b"; // قرمز - زمان گذشته
    if (diffHours < 1) return "#ffd43b"; // زرد - کمتر از 1 ساعت
    if (diffHours < 4) return "#51cf66"; // سبز - کمتر از 4 ساعت
    return "inherit"; // پیش‌فرض
  };

  return (
    <Card
      sx={{
        position: "relative",
        height: "100%",
        background: medication.is_active
          ? MS_GRADIENTS.hero
          : "linear-gradient(135deg, #868f96 0%, #596164 100%)",
        color: "white",
        transition: "transform 0.3s",
        // Mobile First - پیش‌فرض برای موبایل
        fontSize: "0.875rem",

        // Tablet و بالاتر
        [theme.breakpoints.up("sm")]: {
          fontSize: "1rem",
          "&:hover": {
            transform: "translateY(-5px)",
            boxShadow: 3,
          },
        },
      }}
    >
      <CardContent
        sx={{
          // موبایل: padding کمتر
          padding: "12px",
          "&:last-child": { pb: "12px" },

          // تبلت و بالاتر
          [theme.breakpoints.up("sm")]: {
            padding: "16px",
            "&:last-child": { pb: "16px" },
          },
        }}
      >
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="flex-start" // در موبایل flex-start بهتره
          mb={1.5}
          sx={{
            flexDirection: "row",
            gap: 1,
          }}
        >
          <Typography
            variant="h6"
            fontWeight="bold"
            sx={{
              // موبایل
              fontSize: "1rem",
              lineHeight: 1.2,
              wordBreak: "break-word",

              // تبلت و بالاتر
              [theme.breakpoints.up("sm")]: {
                fontSize: "1.25rem",
              },
            }}
          >
            {medication.drug_name}
          </Typography>

          <Chip
            label={medication.is_active ? "فعال" : "غیرفعال"}
            color={medication.is_active ? "success" : "default"}
            size="small"
            sx={{
              color: "white",
              minWidth: "auto",
              height: 24,
              fontSize: "0.7rem",

              [theme.breakpoints.up("sm")]: {
                height: 28,
                fontSize: "0.75rem",
              },
            }}
          />
        </Box>

        {/* Stack برای چیدمان عمودی بهتر در موبایل */}
        <Stack spacing={0.5} sx={{ mb: 1 }}>
          <Typography
            variant="body2"
            sx={{
              fontSize: "0.85rem",
              display: "flex",
              alignItems: "center",
              gap: 0.5,

              [theme.breakpoints.up("sm")]: {
                fontSize: "0.875rem",
              },
            }}
          >
            <span>💊</span>
            <span>
              دوز: {medication.dose}{" "}
              {medication.unit === "pill"
                ? "عدد"
                : medication.unit === "mg"
                ? "میلی‌گرم"
                : medication.unit === "ml"
                ? "میلی‌لیتر"
                : medication.unit === "capsule"
                ? "کپسول"
                : medication.unit}
            </span>
          </Typography>

          <Typography
            variant="body2"
            sx={{
              fontSize: "0.85rem",
              opacity: 0.9,
              display: "flex",
              alignItems: "center",
              gap: 0.5,
              color: getNextDoseColor(),
              fontWeight: getNextDoseColor() === "#ff6b6b" ? "bold" : "normal",

              [theme.breakpoints.up("sm")]: {
                fontSize: "0.875rem",
              },
            }}
          >
            <ScheduleIcon sx={{ fontSize: 18 }} />
            <span>دوز بعدی: {getNextDoseTime()}</span>
          </Typography>

          {medication.next_dose_time && (
            <Typography
              variant="caption"
              sx={{
                fontSize: "0.75rem",
                opacity: 0.8,
                display: "flex",
                alignItems: "center",
                gap: 0.5,

                [theme.breakpoints.up("sm")]: {
                  fontSize: "0.8rem",
                },
              }}
            >
              <span>⏰</span>
              <span>
                {new Date(medication.next_dose_time).toLocaleTimeString(
                  "fa-IR",
                  {
                    hour: "2-digit",
                    minute: "2-digit",
                  }
                )}
              </span>
            </Typography>
          )}
        </Stack>

        {/* اطلاعات اضافی - در موبایل مخفی یا کوچکتر */}
        <Box
          sx={{
            display: { xs: "none", sm: "block" }, // در موبایل مخفی
          }}
        >
          {medication.frequency_hours && (
            <Typography
              variant="caption"
              sx={{ opacity: 0.8, display: "block" }}
            >
              🔄 هر {medication.frequency_hours} ساعت
            </Typography>
          )}
        </Box>

        {medication.end_date && (
          <Typography
            variant="caption"
            sx={{
              opacity: 0.8,
              fontSize: "0.7rem",

              [theme.breakpoints.up("sm")]: {
                fontSize: "0.75rem",
              },
            }}
          >
            📅 تا:{" "}
            {new DateObject({
              date: new Date(medication.end_date),
              calendar: persian,
              locale: persian_fa,
            }).format("MM/DD")}{" "}
            {/* در موبایل فقط ماه/روز */}
          </Typography>
        )}
      </CardContent>

      <CardActions
        sx={{
          justifyContent: "space-between",
          padding: "8px 12px",

          [theme.breakpoints.up("sm")]: {
            padding: "8px 16px",
          },
        }}
      >
        <Box>
          {!medication.was_taken_today && medication.is_active && (
            <Button
              size="small"
              variant="contained"
              color="success"
              onClick={() => onToggleTaken(medication.id)}
              startIcon={<CheckIcon sx={{ fontSize: 16 }} />}
              sx={{
                color: "white",
                fontSize: "0.75rem",
                padding: "4px 8px",
                minWidth: "auto",

                [theme.breakpoints.up("sm")]: {
                  fontSize: "0.8125rem",
                  padding: "5px 15px",
                },
              }}
            >
              مصرف شد
            </Button>
          )}
        </Box>

        <Box sx={{ display: "flex", gap: 0.5 }}>
          <IconButton
            size="small"
            onClick={() => onEdit(medication)}
            sx={{
              color: "white",
              padding: "6px",

              [theme.breakpoints.up("sm")]: {
                padding: "8px",
              },
            }}
          >
            <EditIcon
              sx={{
                fontSize: 18,
                [theme.breakpoints.up("sm")]: { fontSize: 20 },
              }}
            />
          </IconButton>

          <IconButton
            size="small"
            onClick={() => onDelete(medication.id)}
            sx={{
              color: "white",
              padding: "6px",

              [theme.breakpoints.up("sm")]: {
                padding: "8px",
              },
            }}
          >
            <DeleteIcon
              sx={{
                fontSize: 18,
                [theme.breakpoints.up("sm")]: { fontSize: 20 },
              }}
            />
          </IconButton>
        </Box>
      </CardActions>
    </Card>
  );
};

const Medication = () => {
  const { user } = useAuth();

  // States
  const [medications, setMedications] = useState([]);
  const [formData, setFormData] = useState({
    drug_name: "",
    dose: "",
    unit: "pill",
    frequency_hours: 24,
    notes: "",
    is_active: true,
  });

  // 🌟 تاریخ‌ها به صورت DateObject فارسی
  const [startDatePersian, setStartDatePersian] = useState(null);
  const [endDatePersian, setEndDatePersian] = useState(null);
  const [selectedTimes, setSelectedTimes] = useState([]);

  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // دیالوگ‌ها
  const [openDialog, setOpenDialog] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  // فیلترها
  const [filterActive, setFilterActive] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (user) {
      fetchMedications();
    }
  }, [user]);

  // 🌟 توابع تبدیل تاریخ
  const convertPersianToGregorian = (persianDateObject) => {
    if (!persianDateObject) return null;
    const gregorianDate = persianDateObject.toDate();
    return gregorianDate.toISOString().split("T")[0];
  };

  const convertGregorianToPersian = (gregorianDateStr) => {
    if (!gregorianDateStr) return null;
    return new DateObject({
      date: new Date(gregorianDateStr),
      calendar: persian,
      locale: persian_fa,
    });
  };

  // دریافت لیست داروها
  const fetchMedications = async () => {
    setIsLoading(true);
    try {
      const response = await api.get("/medications/");

      // ✅ اصلاح برای Pagination
      const data = response.data;

      // چک کردن اگر Paginated است یا آرایه مستقیم
      if (Array.isArray(data)) {
        setMedications(data);
      } else if (data && Array.isArray(data.results)) {
        setMedications(data.results);
      } else {
        setMedications([]);
        console.warn("Unexpected response format:", data);
      }
    } catch (error) {
      console.error("Fetch error:", error);
      showSnackbar("خطا در دریافت لیست داروها", "error");
      setMedications([]); // ✅ مقدار پیش‌فرض در صورت خطا
    } finally {
      setIsLoading(false);
    }
  };

  const showSnackbar = (message, severity = "success") => {
    setSnackbar({ open: true, message, severity });
  };

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  // مدیریت ساعت‌های مصرف
  const addTimeSlot = () => {
    const newTime = dayjs().hour(8).minute(0);
    setSelectedTimes([...selectedTimes, newTime]);
  };

  const handleTimeChange = (index, newTime) => {
    const updatedTimes = [...selectedTimes];
    updatedTimes[index] = newTime;
    setSelectedTimes(updatedTimes);
  };

  const removeTimeSlot = (index) => {
    setSelectedTimes(selectedTimes.filter((_, i) => i !== index));
  };
  // 🌟 ارسال فرم اصلاح شده
  const handleSubmit = async (e) => {
    e.preventDefault();
    const patientId = localStorage.getItem("patient_id");

    if (!patientId) {
      alert("شناسه بیمار پیدا نشد. لطفاً دوباره وارد شوید.");
      return;
    }
    // ولیدیشن
    if (!formData.drug_name || !formData.dose || !formData.frequency_hours) {
      showSnackbar("لطفاً فیلدهای اجباری را پر کنید", "error");
      return;
    }

    // آماده‌سازی داده‌ها
    const dataToSend = {
      patient: Number(patientId),
      drug_name: formData.drug_name.trim(),
      dose: parseFloat(formData.dose),
      unit: formData.unit || "pill",
      frequency_hours: parseInt(formData.frequency_hours),
      notes: formData.notes || "",
      is_active: formData.is_active,
      start_date: convertPersianToGregorian(startDatePersian),
      end_date: convertPersianToGregorian(endDatePersian),
      times_per_day: selectedTimes
        .map((time) => {
          if (time && time.$d) {
            const d = time.$d;
            const hours = d.getHours().toString().padStart(2, "0");
            const minutes = d.getMinutes().toString().padStart(2, "0");
            return `${hours}:${minutes}:00`;
          } else if (time) {
            const hours = time.getHours().toString().padStart(2, "0");
            const minutes = time.getMinutes().toString().padStart(2, "0");
            return `${hours}:${minutes}:00`;
          }
          return null;
        })
        .filter((t) => t !== null),
    };

    try {
      if (isEditing) {
        await api.put(`/medications/${editId}/`, dataToSend);
        showSnackbar("دارو با موفقیت ویرایش شد", "success");
      } else {
        await api.post("/medications/", dataToSend);
        showSnackbar("دارو با موفقیت اضافه شد", "success");
      }

      handleCloseDialog();
      fetchMedications();
    } catch (error) {
      console.error("Submit error:", error.response?.data);
      const errorMsg =
        error.response?.data?.detail ||
        error.response?.data?.non_field_errors?.[0] ||
        "خطا در ذخیره اطلاعات";
      showSnackbar(errorMsg, "error");
    }
  };

  // 🌟 ویرایش اصلاح شده
  const handleEdit = (med) => {
    setFormData({
      drug_name: med.drug_name,
      dose: med.dose,
      unit: med.unit,
      frequency_hours: med.frequency_hours,
      notes: med.notes || "",
      is_active: med.is_active,
    });

    // تنظیم تاریخ‌ها به فرمت فارسی
    setStartDatePersian(convertGregorianToPersian(med.start_date));
    setEndDatePersian(convertGregorianToPersian(med.end_date));

    // تبدیل ساعت‌ها
    if (med.times_per_day && med.times_per_day.length > 0) {
      const times = med.times_per_day.map((timeStr) => {
        const [hours, minutes] = timeStr.split(":").map(Number);
        return dayjs().hour(hours).minute(minutes);
      });
      setSelectedTimes(times);
    } else {
      setSelectedTimes([]);
    }

    setIsEditing(true);
    setEditId(med.id);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    resetForm();
    setOpenDialog(false);
  };

  const resetForm = () => {
    setFormData({
      drug_name: "",
      dose: "",
      unit: "pill",
      frequency_hours: 24,
      notes: "",
      is_active: true,
    });
    setStartDatePersian(null);
    setEndDatePersian(null);
    setSelectedTimes([]);
    setIsEditing(false);
    setEditId(null);
  };
  // حذف دارو
  const handleDelete = async (id) => {
    setDeleteId(id);
    setDeleteDialog(true);
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/medications/${deleteId}/`);
      showSnackbar("دارو حذف شد", "info");
      fetchMedications();
    } catch (error) {
      showSnackbar("خطا در حذف دارو", "error");
    } finally {
      setDeleteDialog(false);
      setDeleteId(null);
    }
  };

  // تغییر وضعیت مصرف
  const handleToggleTaken = async (id) => {
    try {
      await api.post(`/medications/${id}/take_medication/`);
      showSnackbar("مصرف دارو ثبت شد", "success");
      fetchMedications();
    } catch (error) {
      showSnackbar("خطا در ثبت مصرف", "error");
    }
  };

  // فیلتر داروها
  const filteredMedications = medications.filter((m) => {
    const matchSearch = m.drug_name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchActive = !filterActive || m.is_active;
    return matchSearch && matchActive;
  });

  // باز کردن دیالوگ افزودن
  const openAddDialog = () => {
    resetForm();
    setOpenDialog(true);
  };
  if (!user) {
    return (
      <Container>
        <Alert severity="warning">برای مشاهده این بخش ابتدا وارد شوید</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Paper sx={{ p: 3, mb: 4 }}>
        {/* عنوان + دکمه افزودن */}
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mb={3}
        >
          <Typography variant="h5" fontWeight="bold">
            مدیریت داروها
          </Typography>
          <Tooltip title="افزودن دارو">
            <Fab color="primary" size="small" onClick={openAddDialog}>
              <AddIcon />
            </Fab>
          </Tooltip>
        </Box>

        {/* بخش جستجو و فیلتر */}
        <Box display="flex" gap={2} mb={3}>
          <TextField
            size="small"
            placeholder="جستجو..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: <SearchIcon sx={{ mr: 1 }} />,
            }}
          />
          <FormControlLabel
            control={
              <Switch
                checked={filterActive}
                onChange={(e) => setFilterActive(e.target.checked)}
                color="primary"
              />
            }
            label="فقط داروهای فعال"
          />
        </Box>

        {/* لیست داروها */}
        {isLoading ? (
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            minHeight={200}
          >
            <CircularProgress />
          </Box>
        ) : filteredMedications.length === 0 ? (
          <Alert severity="info">هیچ دارویی یافت نشد</Alert>
        ) : (
          <Grid container spacing={2}>
            {filteredMedications.map((med) => (
              <Grid key={med.id} item xs={12} sm={6} md={4}>
                <MedicationCard
                  medication={med}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onToggleTaken={handleToggleTaken}
                />
              </Grid>
            ))}
          </Grid>
        )}
      </Paper>

      {/* Snackbar اعلان‌ها */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      {/* دیالوگ افزودن/ویرایش دارو */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>{isEditing ? "ویرایش دارو" : "افزودن دارو"}</DialogTitle>
        <DialogContent dividers>
          <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1 }}>
            <TextField
              fullWidth
              label="نام دارو"
              name="drug_name"
              value={formData.drug_name}
              onChange={handleChange}
              sx={{ mb: 2 }}
              required
            />

            <Grid container spacing={2}>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel>واحد</InputLabel>
                  <Select
                    name="unit"
                    value={formData.unit}
                    onChange={handleChange}
                    label="واحد"
                  >
                    <MenuItem value="pill">💊 عدد</MenuItem>
                    <MenuItem value="mg">⚖️ میلی‌گرم</MenuItem>
                    <MenuItem value="ml">💧 میلی‌لیتر</MenuItem>
                    <MenuItem value="capsule">💉 کپسول</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <TextField
                  fullWidth
                  label="تعداد/مقدار"
                  name="dose"
                  type="number"
                  value={formData.dose}
                  onChange={handleChange}
                  sx={{ mb: 2 }}
                  InputProps={{ inputProps: { min: 0, step: 0.5 } }}
                />
              </Grid>
            </Grid>

            <TextField
              fullWidth
              label="بازه مصرف (ساعت)"
              name="frequency_hours"
              type="number"
              value={formData.frequency_hours}
              onChange={handleChange}
              sx={{ mb: 2 }}
              required
            />

            {/* تاریخ شروع و پایان - تقویم فارسی */}
            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid item xs={6}>
                <Typography variant="caption">تاریخ شروع</Typography>
                <DatePicker
                  calendar={persian}
                  locale={persian_fa}
                  value={startDatePersian}
                  onChange={setStartDatePersian}
                  style={{ width: "100%", padding: "8px" }}
                />
              </Grid>
              <Grid item xs={6}>
                <Typography variant="caption">تاریخ پایان</Typography>
                <DatePicker
                  calendar={persian}
                  locale={persian_fa}
                  value={endDatePersian}
                  onChange={setEndDatePersian}
                  style={{ width: "100%", padding: "8px" }}
                />
              </Grid>
            </Grid>

            {/* ساعت‌های مصرف */}
            <Box sx={{ mb: 2 }}>
              <Typography variant="caption">زمان‌های مصرف در روز</Typography>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                {selectedTimes.map((time, index) => (
                  <Box
                    key={index}
                    display="flex"
                    alignItems="center"
                    gap={1}
                    mb={1}
                  >
                    <TimePicker
                      value={time}
                      onChange={(newTime) => handleTimeChange(index, newTime)}
                    />
                    <Button
                      variant="outlined"
                      color="error"
                      size="small"
                      onClick={() => removeTimeSlot(index)}
                    >
                      حذف
                    </Button>
                  </Box>
                ))}
              </LocalizationProvider>
              <Button variant="outlined" onClick={addTimeSlot} sx={{ mt: 1 }}>
                افزودن ساعت مصرف
              </Button>
            </Box>

            <TextField
              fullWidth
              label="یادداشت‌ها"
              name="notes"
              multiline
              rows={3}
              value={formData.notes}
              onChange={handleChange}
              sx={{ mb: 2 }}
            />

            <FormControlLabel
              control={
                <Switch
                  checked={formData.is_active}
                  onChange={(e) =>
                    setFormData({ ...formData, is_active: e.target.checked })
                  }
                />
              }
              label="دارو فعال باشد"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>انصراف</Button>
          <Button variant="contained" onClick={handleSubmit}>
            {isEditing ? "ثبت تغییرات" : "افزودن"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* دیالوگ تایید حذف */}
      <Dialog open={deleteDialog} onClose={() => setDeleteDialog(false)}>
        <DialogTitle>تایید حذف</DialogTitle>
        <DialogContent dividers>آیا از حذف این دارو مطمئن هستید؟</DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog(false)}>انصراف</Button>
          <Button variant="contained" color="error" onClick={confirmDelete}>
            حذف
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Medication;
