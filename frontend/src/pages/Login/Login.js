import React, { useState } from "react";
import { TextField, Button, Box, Typography } from "@mui/material";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [formData, setFormData] = useState({ phone_number: "", password: "" });
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(
        "http://localhost:8000/api/login/",
        formData
      );

      localStorage.setItem("access_token", res.data.access);
      localStorage.setItem("refresh_token", res.data.refresh);

      // در اینجا میتونی بعداً از بک‌اند چک کنی پروفایل ناقصه یا نه
      navigate("/complete-profile");
    } catch (err) {
      alert("ورود ناموفق!");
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
    </Box>
  );
}
