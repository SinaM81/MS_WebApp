// src/Services/blogService.js
import axios from "axios";

// ✅ استفاده از Environment Variable یکسان
const getApiUrl = () => {
  if (process.env.REACT_APP_API_BASE_URL) {
    return process.env.REACT_APP_API_BASE_URL;
  }

  if (
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1"
  ) {
    return "http://localhost:8000";
  }

  return window.location.origin;
};

const API_URL = getApiUrl();

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add token to requests if exists
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const blogService = {
  getCategories: async () => {
    const response = await api.get("/api/categories/");
    return response.data;
  },

  getBlogs: async (categorySlug = null) => {
    let url = "/api/blogs/";
    if (categorySlug) {
      url += `?category=${categorySlug}`;
    }
    const response = await api.get(url);
    return response.data;
  },

  getBlogById: async (id) => {
    const response = await api.get(`/api/blogs/${id}/`);
    return response.data;
  },

  getBlogsByCategory: async (categorySlug) => {
    const response = await api.get(`/api/blogs/?category=${categorySlug}`);
    return response.data;
  },
};

export default blogService;
