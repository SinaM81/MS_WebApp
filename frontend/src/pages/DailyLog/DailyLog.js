import { useState } from "react";
import {
  Box,
  TextField,
  Slider,
  Typography,
  Button,
  MenuItem,
  FormControlLabel,
  Checkbox,
} from "@mui/material";
import api from "../../Services/api";

export default function DailyLog() {
  const [formData, setFormData] = useState({
    log_date: "",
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

  const MOOOD_OPTIONS = [
    { value: "very_good", label: "خیلی خوب" },
    { value: "good", label: "خوب" },
    { value: "medium", label: "معمولی" },
    { value: "bad", label: "بد" },
    { value: "very_bad", label: "خیلی بد" },
  ];

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    const patientId = localStorage.getItem("patient_id");

    if (!patientId) {
      alert("شناسه بیمار پیدا نشد. لطفاً دوباره وارد شوید.");
      return;
    }

    if (!formData.mood) {
      alert("خلق‌وخو را انتخاب کنید.");
      return;
    }

    try {
      const today = new Date().toISOString().split("T")[0];
      const payload = {
        ...formData,
        log_date: formData.log_date || today,
        patient: Number(patientId),
      };

      console.log("Payload sent:", payload);

      const res = await api.post("/daily_logs/", payload);
      alert("گزارش روزانه با موفقیت ثبت شد");
      console.log("Saved:", res.data);
    } catch (err) {
      console.error("خطا در ذخیره گزارش:", err.response?.data || err.message);
      alert("خطا در ذخیره گزارش");
    }
  };

  return (
    <Box sx={{ p: 2 }}>
      <TextField
        select
        fullWidth
        label="خلق‌وخو"
        value={formData.mood}
        onChange={(e) => handleChange("mood", e.target.value)}
        sx={{ mt: 2 }}
      >
        {MOOOD_OPTIONS.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </TextField>

      <Typography sx={{ mt: 2 }}>سطح فعالیت</Typography>
      <Slider
        value={formData.activity_level_score}
        onChange={(e, val) => handleChange("activity_level_score", val)}
        min={1}
        max={10}
      />

      <TextField
        multiline
        fullWidth
        label="توضیحات فعالیت"
        value={formData.activity_note}
        onChange={(e) => handleChange("activity_note", e.target.value)}
        sx={{ mt: 2 }}
      />

      <Typography sx={{ mt: 2 }}>سطح خستگی</Typography>
      <Slider
        value={formData.fatigue_level}
        onChange={(e, val) => handleChange("fatigue_level", val)}
        min={1}
        max={10}
      />

      <FormControlLabel
        control={
          <Checkbox
            checked={formData.had_seizure}
            onChange={(e) => handleChange("had_seizure", e.target.checked)}
          />
        }
        label="آیا امروز تشنج داشتید؟"
        sx={{ mt: 2 }}
      />

      <TextField
        type="text"
        fullWidth
        label="مدت تشنج (دقیقه)"
        value={formData.seizure_duration}
        onChange={(e) => handleChange("seizure_duration", e.target.value)}
        sx={{ mt: 2 }}
      />

      <Typography sx={{ mt: 2 }}>کیفیت خواب</Typography>
      <Slider
        value={formData.sleep_quality}
        onChange={(e, val) => handleChange("sleep_quality", val)}
        min={1}
        max={10}
      />

      <TextField
        multiline
        fullWidth
        label="افکار هنگام خستگی"
        value={formData.cognitive_thoughts_when_tired}
        onChange={(e) =>
          handleChange("cognitive_thoughts_when_tired", e.target.value)
        }
        sx={{ mt: 2 }}
      />

      <TextField
        multiline
        fullWidth
        label="تمرینات انجام شده"
        value={formData.practical_exercises_done}
        onChange={(e) =>
          handleChange("practical_exercises_done", e.target.value)
        }
        sx={{ mt: 2 }}
      />

      <TextField
        multiline
        fullWidth
        label="یادداشت برنامه‌ریزی"
        value={formData.planning_notes}
        onChange={(e) => handleChange("planning_notes", e.target.value)}
        sx={{ mt: 2 }}
      />

      <Button
        variant="contained"
        fullWidth
        sx={{ mt: 3 }}
        onClick={handleSubmit}
      >
        ذخیره گزارش
      </Button>
    </Box>
  );
}
