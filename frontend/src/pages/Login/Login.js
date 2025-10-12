import React, { useState } from "react";
import { TextField, Button, Box, Typography, Alert } from "@mui/material";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../Contexts/AuthContext";

export default function Login() {
  const [formData, setFormData] = useState({ phone_number: "", password: "" });
  const navigate = useNavigate();
  const [error, setError] = useState(""); // استیت برای نمایش خطا
  const auth = useAuth(); // دسترسی به مرکز فرماندهی

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); // ریست کردن خطا قبل از هر تلاش

    try {
      // استفاده از تابع login از context
      const loggedInUser = await auth.login(
        formData.phone_number,
        formData.password
      );

      // منطق تکمیل پروفایل
      // فرض می‌کنیم اگر کاربر اسم نداشته باشد، پروفایلش ناقص است
      if (!loggedInUser.first_name) {
        navigate("/complete-profile");
      } else {
        navigate("/"); // یا هر مسیر اصلی دیگری مثل /dashboard
      }
    } catch (err) {
      setError("شماره موبایل یا رمز عبور اشتباه است.");
      console.error(err);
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
        maxWidth: 400,
        mx: "auto",
        mt: 5,
      }}
    >
      <Typography variant="h5" textAlign="center">
        ورود
      </Typography>
      {error && <Alert severity="error">{error}</Alert>} {/* نمایش خطا */}
      <TextField
        label="شماره موبایل"
        name="phone_number"
        value={formData.phone_number}
        onChange={handleChange}
        fullWidth
      />
      <TextField
        label="رمز عبور"
        type="password"
        name="password"
        value={formData.password}
        onChange={handleChange}
        fullWidth
      />
      <Button type="submit" variant="contained" color="primary" fullWidth>
        ورود
      </Button>
      <Typography align="center" sx={{ mt: 2 }}>
        حساب کاربری ندارید؟{" "}
        <Link
          to="/register"
          style={{
            textDecoration: "none", // برای برداشتن خط زیر لینک
            color: "#1976d2", // برای ارث‌بری رنگ از والد
          }}
        >
          ثبت‌ نام کنید
        </Link>
      </Typography>
    </Box>
  );
}
