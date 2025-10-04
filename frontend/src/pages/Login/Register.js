import { Box, Button, TextField, Typography } from "@mui/material";
import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const [formData, setFormData] = useState({ phone_number: "", password: "" });
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:8000/api/register/", formData);
      const res = await axios.post(
        "http://localhost:8000/api/login/",
        formData
      );
      localStorage.setItem("access_token", res.data.access);
      localStorage.setItem("refresh_token", res.data.refresh);

      navigate("/complete-profile");
    } catch (err) {
      alert("ثبت نام ناموفق");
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
