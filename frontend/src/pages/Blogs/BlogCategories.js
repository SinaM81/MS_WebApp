// src/Components/Blog/BlogCategories.jsx
import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Card,
  CardMedia,
  CardContent,
  Grid,
  Skeleton,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import blogService from "../../Services/blogService";

const BlogCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const data = await blogService.getCategories(); // ✅ صحیح
        // اگه paginated هست:
        setCategories(data.results || data);
      } catch (err) {
        console.error("Error fetching categories:", err);
        setError("خطا در بارگذاری دسته‌بندی‌ها");
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  const handleCategoryClick = (slug) => {
    navigate(`/blogs/${slug}`);
  };

  if (loading) {
    return (
      <Box sx={{ p: 2 }}>
        <Grid container spacing={2}>
          {[1, 2, 3, 4].map((item) => (
            <Grid item xs={6} sm={4} md={3} key={item}>
              <Skeleton
                variant="rectangular"
                height={150}
                sx={{ borderRadius: 2 }}
              />
              <Skeleton variant="text" sx={{ mt: 1 }} />
            </Grid>
          ))}
        </Grid>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 2, textAlign: "center" }}>
        <Typography color="error">{error}</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h5" sx={{ mb: 2, fontWeight: "bold" }}>
        دسته‌بندی مقالات
      </Typography>
      <Grid container spacing={2}>
        {categories.map((category) => (
          <Grid item xs={6} sm={4} md={3} key={category.id}>
            <Card
              sx={{
                cursor: "pointer",
                borderRadius: 2,
                transition: "transform 0.2s",
                "&:hover": { transform: "scale(1.02)" },
              }}
              onClick={() => handleCategoryClick(category.slug)}
            >
              <CardMedia
                component="img"
                height="120"
                image={category.cover_image || "/default-category.jpg"}
                alt={category.name}
                sx={{ objectFit: "cover" }}
              />
              <CardContent sx={{ p: 1.5 }}>
                <Typography variant="subtitle1" fontWeight="bold">
                  {category.name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {category.blog_count} مقاله
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default BlogCategories;
