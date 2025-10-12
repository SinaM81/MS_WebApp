import React, { useState } from "react";
import {
  Box,
  Button,
  TextField,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
} from "@mui/material";
import { useNavigate } from "react-router-dom"; // اضافه شد
import api from "../../Services/api"; // مسیر تنظیم شود
import BirthDateInput from "../../Css/Components/BirthDateInput"; // مسیر تنظیم شود

export default function CompleteProfile() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    birth_date_text: "",
    gender: "",
    education_level: "",
    employment_status: "",
    diagnosis_date_text: "",
    ms_type: "",
    monthly_seizure_frequency: "",
    daily_seizure_frequency: "",
  });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const token = localStorage.getItem("access_token");
    if (!token) {
      alert("توکن JWT موجود نیست، لطفاً دوباره وارد شوید.");
      return;
    }

    try {
      const response = await api.patch("/update-profile/", formData, {
        headers: {
          Authorization: `Bearer ${token}`, // اینترسپتور در api.js خودش نگه‌داری می‌کند
        },
      });
      alert("اطلاعات با موفقیت ذخیره شد!");
      navigate("/");
    } catch (err) {
      console.error("خطا:", err.response?.data || err.message);
      alert("خطا در ذخیره اطلاعات");
    }
  };
  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: 2,
        fontSize: "0.9rem",
        mx: "auto",
        maxWidth: "400px",
        my: "25px",
      }}
    >
      <TextField
        label="نام"
        name="first_name"
        value={formData.first_name}
        onChange={handleChange}
      />
      <TextField
        label="نام خانوادگی"
        name="last_name"
        value={formData.last_name}
        onChange={handleChange}
      />

      {/* تاریخ تولد */}
      <BirthDateInput
        label="تاریخ تولد"
        name="birth_date_text"
        value={formData.birth_date_text}
        onChange={handleChange}
      />

      <FormControl fullWidth>
        <InputLabel id="gender-label">جنسیت</InputLabel>
        <Select
          labelId="gender-label"
          name="gender"
          value={formData.gender}
          onChange={handleChange}
        >
          <MenuItem value="">انتخاب جنسیت</MenuItem>
          <MenuItem value="male">مرد</MenuItem>
          <MenuItem value="female">زن</MenuItem>
          <MenuItem value="other">سایر</MenuItem>
        </Select>
      </FormControl>

      <TextField
        label="تحصیلات"
        name="education_level"
        value={formData.education_level}
        onChange={handleChange}
      />

      <TextField
        label="وضعیت شغلی"
        name="employment_status"
        value={formData.employment_status}
        onChange={handleChange}
      />

      {/* تاریخ تشخیص */}
      <BirthDateInput
        label="تاریخ تشخیص"
        name="diagnosis_date_text"
        value={formData.diagnosis_date_text}
        onChange={handleChange}
      />

      <TextField
        label="نوع MS"
        name="ms_type"
        value={formData.ms_type}
        onChange={handleChange}
      />

      <TextField
        label="تشنج ماهانه"
        name="monthly_seizure_frequency"
        type="number"
        value={formData.monthly_seizure_frequency}
        onChange={handleChange}
      />

      <TextField
        label="تشنج روزانه"
        name="daily_seizure_frequency"
        type="number"
        value={formData.daily_seizure_frequency}
        onChange={handleChange}
      />

      <Button type="submit" variant="contained" color="primary">
        ذخیره
      </Button>
    </Box>
  );
}
