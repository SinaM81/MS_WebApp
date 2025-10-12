import React, { useEffect, useState } from "react";

// 📦 کامپوننت‌های MUI
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  IconButton,
  Box,
  Stack,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import { useAuth } from "../../Contexts/AuthContext";
import api from "../../Services/api";

const Medication = () => {
  const { logout } = useAuth();
  const [medications, setMedications] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    dosage: "",
    unit: "",
    frequency: "",
    start_date: "",
    end_date: "",
  });
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);

  // 📥 گرفتن داده‌ها
  useEffect(() => {
    fetchMedications();
  }, []);

  const fetchMedications = async () => {
    try {
      const response = await api.get("medications/");
      setMedications(response.data);
    } catch (error) {
      console.error("Error fetching medications", error);
      if (error.response?.status === 401) logout();
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // ✨ افزودن یا ویرایش دارو
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await api.put(`medications/${editId}/`, formData);
      } else {
        await api.post("medications/", formData);
      }

      setFormData({
        name: "",
        dosage: "",
        unit: "",
        frequency: "",
        start_date: "",
        end_date: "",
      });
      setIsEditing(false);
      setEditId(null);
      fetchMedications();
    } catch (error) {
      console.error("Error saving medication", error);
    }
  };

  // 🧹 حذف دارو
  const handleDelete = async (id) => {
    try {
      await api.delete(`medications/${id}/`);
      setMedications(medications.filter((m) => m.id !== id));
    } catch (error) {
      console.error("Error deleting medication", error);
    }
  };

  // ✏️ آماده‌سازی برای ویرایش
  const handleEdit = (med) => {
    setFormData({
      name: med.name,
      dosage: med.dosage,
      unit: med.unit,
      frequency: med.frequency,
      start_date: med.start_date,
      end_date: med.end_date,
    });
    setIsEditing(true);
    setEditId(med.id);
  };

  return (
    <Container maxWidth="md" sx={{ mt: 6, mb: 10 }}>
      <Typography variant="h5" fontWeight="bold" gutterBottom align="center">
        مدیریت داروها 💊
      </Typography>

      {/* 📋 فرم */}
      <Card elevation={3} sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          {isEditing ? "ویرایش دارو" : "افزودن دارو جدید"}
        </Typography>

        <Box
          component="form"
          onSubmit={handleSubmit}
          noValidate
          autoComplete="off"
        >
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                label="نام دارو"
                name="name"
                value={formData.name}
                onChange={handleChange}
                fullWidth
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="دوز"
                name="dosage"
                type="number"
                value={formData.dosage}
                onChange={handleChange}
                fullWidth
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="واحد (مثلاً mg)"
                name="unit"
                value={formData.unit}
                onChange={handleChange}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="فاصله زمانی (مثلاً هر ۸ ساعت)"
                name="frequency"
                value={formData.frequency}
                onChange={handleChange}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="تاریخ شروع"
                name="start_date"
                type="date"
                value={formData.start_date}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="تاریخ پایان"
                name="end_date"
                type="date"
                value={formData.end_date}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
                fullWidth
              />
            </Grid>
          </Grid>

          <Box sx={{ textAlign: "center", mt: 3 }}>
            <Button
              type="submit"
              startIcon={<AddCircleOutlineIcon />}
              variant="contained"
              size="large"
              color={isEditing ? "warning" : "primary"}
            >
              {isEditing ? "ثبت تغییرات" : "افزودن دارو"}
            </Button>
          </Box>
        </Box>
      </Card>

      {/* لیست داروها */}
      <Typography variant="h6" gutterBottom>
        داروهای ثبت‌شده
      </Typography>

      <Grid container spacing={2}>
        {medications.map((m) => (
          <Grid item xs={12} sm={6} key={m.id}>
            <Card variant="outlined" sx={{ position: "relative" }}>
              <CardContent>
                <Typography variant="subtitle1" fontWeight="bold">
                  {m.name}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {m.dosage} {m.unit} / {m.frequency}
                </Typography>
                <Typography variant="body2" sx={{ mt: 1 }}>
                  از {m.start_date} تا {m.end_date || "نامشخص"}
                </Typography>
              </CardContent>

              <Stack
                direction="row"
                spacing={1}
                justifyContent="flex-end"
                sx={{ p: 1 }}
              >
                <IconButton
                  color="warning"
                  onClick={() => handleEdit(m)}
                  aria-label="edit"
                >
                  <EditIcon />
                </IconButton>
                <IconButton
                  color="error"
                  onClick={() => handleDelete(m.id)}
                  aria-label="delete"
                >
                  <DeleteIcon />
                </IconButton>
              </Stack>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
};

export default Medication;
