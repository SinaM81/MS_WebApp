import { Box, Button, TextField, Typography } from "@mui/material";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../Contexts/AuthContext";
import api from "../../Services/api";

export default function Register() {
  const [formData, setFormData] = useState({ phone_number: "", password: "" });
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const auth = useAuth();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      // ✅ استفاده از api مرکزی به جای axios مستقیم
      await api.post("/register/", formData);

      // مرحله ۲: لاگین خودکار
      const loggedInUser = await auth.login(
        formData.phone_number,
        formData.password
      );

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
      {error && (
        <Typography color="error" textAlign="center">
          {error}
        </Typography>
      )}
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
