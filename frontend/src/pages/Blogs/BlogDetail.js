// src/Components/Blog/BlogDetail.jsx
import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Card,
  CardMedia,
  Skeleton,
  Chip,
  Button,
  Divider,
  Container,
} from "@mui/material";
import { useParams, useNavigate } from "react-router-dom";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import blogService from "../../Services/blogService";
import { MS_COLORS, MS_GRADIENTS } from "../../utils/Constant";

const BlogDetail = () => {
  const { slug, id } = useParams();
  const navigate = useNavigate();

  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBlogDetail = async () => {
      try {
        setLoading(true);
        const data = await blogService.getBlogById(id);
        setBlog(data);
      } catch (err) {
        console.error("Error fetching blog detail:", err);
        setError("خطا در بارگذاری مقاله");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchBlogDetail();
    }
  }, [id]);

  const handleBack = () => {
    navigate(`/blogs/${slug}`);
  };

  // ✅ استایل‌های ریسپانسیو برای محتوای HTML
  const contentStyles = {
    // تنظیمات پایه
    lineHeight: { xs: 1.8, md: 2 },
    fontSize: { xs: "0.95rem", sm: "1rem", md: "1.1rem" },
    color: "text.primary",
    textAlign: "justify",

    // ✅ پاراگراف‌ها
    "& p": {
      mb: { xs: 1.5, md: 2 },
      mt: 0,
    },

    // ✅ حذف فاصله‌های اضافی &nbsp;
    "& p:empty, & p:has(> br:only-child)": {
      display: "none",
    },

    // ✅ هدر H1 - ریسپانسیو
    "& h1": {
      fontSize: { xs: "1.5rem", sm: "1.75rem", md: "2rem" },
      fontWeight: 700,
      mt: { xs: 2.5, md: 3 },
      mb: { xs: 1, md: 1.5 },
      color: "text.primary",
      lineHeight: 1.4,
    },

    // ✅ هدر H2 - ریسپانسیو
    "& h2": {
      fontSize: { xs: "1.25rem", sm: "1.4rem", md: "1.5rem" },
      fontWeight: 700,
      mt: { xs: 2, md: 2.5 },
      mb: { xs: 0.75, md: 1 },
      color: "text.primary",
      lineHeight: 1.4,
    },

    // ✅ هدر H3 - ریسپانسیو
    "& h3": {
      fontSize: { xs: "1.1rem", sm: "1.2rem", md: "1.3rem" },
      fontWeight: 600,
      mt: { xs: 1.5, md: 2 },
      mb: { xs: 0.5, md: 0.75 },
      color: "text.primary",
      lineHeight: 1.4,
    },

    // ✅ هدر H4 - ریسپانسیو
    "& h4": {
      fontSize: { xs: "1rem", sm: "1.1rem", md: "1.15rem" },
      fontWeight: 600,
      mt: { xs: 1.25, md: 1.5 },
      mb: { xs: 0.5, md: 0.75 },
      color: "text.primary",
      lineHeight: 1.4,
    },

    // ✅ هدر H5 - ریسپانسیو
    "& h5": {
      fontSize: { xs: "0.95rem", sm: "1rem", md: "1.05rem" },
      fontWeight: 600,
      mt: { xs: 1, md: 1.25 },
      mb: { xs: 0.5, md: 0.5 },
      color: "text.primary",
    },

    // ✅ هدر H6 - ریسپانسیو
    "& h6": {
      fontSize: { xs: "0.9rem", sm: "0.95rem", md: "1rem" },
      fontWeight: 600,
      mt: { xs: 1, md: 1 },
      mb: { xs: 0.5, md: 0.5 },
      color: "text.secondary",
    },

    // ✅ لینک‌ها (<a>) - استایل جذاب
    "& a": {
      color: "primary.main",
      textDecoration: "none",
      borderBottom: "1px solid transparent",
      transition: "all 0.2s ease-in-out",
      fontWeight: 500,
      "&:hover": {
        color: "primary.dark",
        borderBottomColor: "primary.main",
      },
    },

    // ✅ لیست‌ها
    "& ul, & ol": {
      pr: { xs: 2, md: 3 },
      pl: 0,
      mb: { xs: 1.5, md: 2 },
    },

    "& li": {
      mb: { xs: 0.5, md: 0.75 },
    },

    // ✅ تصاویر
    "& img": {
      maxWidth: "100%",
      height: "auto",
      borderRadius: 2,
      my: { xs: 1.5, md: 2 },
      display: "block",
      mx: "auto",
    },

    // ✅ بلوک‌های نقل قول
    "& blockquote": {
      borderRight: "4px solid",
      borderColor: "primary.main",
      pr: 2,
      mr: 0,
      ml: { xs: 1, md: 2 },
      py: 1,
      my: { xs: 1.5, md: 2 },
      bgcolor: "action.hover",
      borderRadius: "0 8px 8px 0",
      fontStyle: "italic",
    },

    // ✅ کد
    "& code": {
      bgcolor: "grey.100",
      px: 0.75,
      py: 0.25,
      borderRadius: 1,
      fontFamily: "monospace",
      fontSize: "0.9em",
    },

    "& pre": {
      bgcolor: "grey.900",
      color: "grey.100",
      p: 2,
      borderRadius: 2,
      overflow: "auto",
      my: { xs: 1.5, md: 2 },
      "& code": {
        bgcolor: "transparent",
        p: 0,
      },
    },

    // ✅ جدول
    "& table": {
      width: "100%",
      borderCollapse: "collapse",
      my: { xs: 1.5, md: 2 },
      "& th, & td": {
        border: "1px solid",
        borderColor: "divider",
        p: { xs: 1, md: 1.5 },
        textAlign: "right",
      },
      "& th": {
        bgcolor: "grey.100",
        fontWeight: 600,
      },
    },

    // ✅ خط افقی
    "& hr": {
      border: "none",
      borderTop: "1px solid",
      borderColor: "divider",
      my: { xs: 2, md: 3 },
    },

    // ✅ متن bold و italic
    "& strong, & b": {
      fontWeight: 600,
    },

    "& em, & i": {
      fontStyle: "italic",
    },
  };

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ py: { xs: 2, md: 3 } }}>
        <Skeleton
          variant="rectangular"
          height={200}
          sx={{ borderRadius: 2, mb: 2 }}
        />
        <Skeleton variant="text" height={40} sx={{ mb: 1 }} />
        <Skeleton variant="text" height={20} width="60%" sx={{ mb: 2 }} />
        <Skeleton variant="rectangular" height={300} />
      </Container>
    );
  }

  if (error) {
    return (
      <Container
        maxWidth="md"
        sx={{ py: { xs: 2, md: 3 }, textAlign: "center" }}
      >
        <Typography color="error" sx={{ mb: 2 }}>
          {error}
        </Typography>
        <Button
          variant="outlined"
          startIcon={<ArrowForwardIcon />}
          onClick={handleBack}
        >
          بازگشت
        </Button>
      </Container>
    );
  }

  if (!blog) {
    return (
      <Container
        maxWidth="md"
        sx={{ py: { xs: 2, md: 3 }, textAlign: "center" }}
      >
        <Typography>مقاله یافت نشد</Typography>
      </Container>
    );
  }

  return (
    <Container
      maxWidth="md"
      sx={{
        py: { xs: 2, sm: 3, md: 4 },
        px: { xs: 2, sm: 3 },
      }}
    >
      {/* ✅ دکمه برگشت بالا */}
      <Button
        variant="text"
        startIcon={<ArrowForwardIcon />}
        onClick={handleBack}
        sx={{
          mb: { xs: 2, md: 3 },
          color: "text.secondary",
          "&:hover": {
            color: "primary.main",
            bgcolor: "transparent",
          },
        }}
      >
        بازگشت به لیست
      </Button>

      {/* ✅ تصویر کاور */}
      {blog.cover_image_url && (
        <Card
          sx={{
            mb: { xs: 2, md: 3 },
            borderRadius: { xs: 2, md: 3 },
            overflow: "hidden",
            boxShadow: 2,
          }}
        >
          <CardMedia
            component="img"
            height="auto"
            image={blog.cover_image_url}
            alt={blog.title}
            sx={{
              objectFit: "cover",
              maxHeight: { xs: 200, sm: 280, md: 350 },
              width: "100%",
            }}
          />
        </Card>
      )}

      {/* ✅ دسته‌بندی */}
      {blog.category_name && (
        <Chip
          label={blog.category_name}
          size="small"
          sx={{
            mb: { xs: 1.5, md: 2 },
            bgcolor: MS_COLORS.primary,
            color: "white",
            fontWeight: 500,
            fontSize: { xs: "0.75rem", md: "0.8rem" },
          }}
        />
      )}

      {/* ✅ عنوان - ریسپانسیو */}
      <Typography
        variant="h1"
        component="h1"
        sx={{
          fontWeight: 700,
          mb: { xs: 1.5, md: 2 },
          fontSize: { xs: "1.5rem", sm: "1.75rem", md: "2rem", lg: "2.25rem" },
          lineHeight: 1.4,
          color: "text.primary",
        }}
      >
        {blog.title}
      </Typography>

      {/* ✅ اطلاعات مقاله */}
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: { xs: 1.5, md: 2 },
          mb: { xs: 2, md: 3 },
          color: "text.secondary",
          fontSize: { xs: "0.8rem", md: "0.875rem" },
        }}
      >
        <Typography variant="body2" sx={{ fontSize: "inherit" }}>
          📅 {new Date(blog.created_at).toLocaleDateString("fa-IR")}
        </Typography>
        {blog.author_name && (
          <Typography variant="body2" sx={{ fontSize: "inherit" }}>
            ✍️ {blog.author_name}
          </Typography>
        )}
        {blog.reading_time && (
          <Typography variant="body2" sx={{ fontSize: "inherit" }}>
            ⏱️ {blog.reading_time} دقیقه مطالعه
          </Typography>
        )}
      </Box>

      <Divider sx={{ mb: { xs: 2, md: 3 } }} />

      {/* ✅ محتوای مقاله با استایل‌های ریسپانسیو */}
      <Box
        className="blog-content"
        sx={contentStyles}
        dangerouslySetInnerHTML={{ __html: blog.content }}
      />

      <Divider sx={{ my: { xs: 3, md: 4 } }} />

      {/* ✅ دکمه برگشت پایین - طراحی جدید و جذاب */}
      <Box sx={{ textAlign: "center" }}>
        <Button
          variant="contained"
          onClick={handleBack}
          startIcon={<ArrowForwardIcon />}
          sx={{
            px: { xs: 3, md: 4 },
            py: { xs: 1.25, md: 1.5 },
            borderRadius: "50px",
            fontSize: { xs: "0.9rem", md: "1rem" },
            fontWeight: 600,
            background: MS_GRADIENTS.physical,
            boxShadow: "0 4px 15px rgba(102, 126, 234, 0.4)",
            transition: "all 0.3s ease",
            "&:hover": {
              transform: "translateY(-2px)",
              boxShadow: "0 6px 20px rgba(102, 126, 234, 0.5)",
              background: MS_GRADIENTS.hero,
            },
            "&:active": {
              transform: "translateY(0)",
            },
          }}
        >
          بازگشت به لیست مقالات
        </Button>
      </Box>

      {/* ✅ فاصله پایین */}
      <Box sx={{ height: { xs: 40, md: 60 } }} />
    </Container>
  );
};

export default BlogDetail;
