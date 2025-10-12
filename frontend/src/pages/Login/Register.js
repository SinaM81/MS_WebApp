import { Box, Button, TextField, Typography } from "@mui/material";
import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../Contexts/AuthContext";

export default function Register() {
  const [formData, setFormData] = useState({ phone_number: "", password: "" });
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const auth = useAuth(); // دسترسی به مرکز فرماندهی

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      // مرحله ۱: ثبت نام
      await axios.post("http://localhost:8000/api/register/", formData);

      // مرحله ۲: لاگین خودکار
      const loggedInUser = await auth.login(
        formData.phone_number,
        formData.password
      );

      // بعد از ثبت‌نام، پروفایل قطعا ناقص است، پس مستقیم به صفحه تکمیل پروفایل می‌رویم
      navigate("/complete-profile");
    } catch (err) {
      setError("ثبت‌نام ناموفق بود. ممکن است این شماره قبلا ثبت شده باشد.");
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
        ثبت نام
      </Typography>
      <TextField
        label="شماره موبایل"
        type="tel"
        name="phone_number"
        inputMode="numeric"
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
        ثبت نام
      </Button>
    </Box>
  );
}
