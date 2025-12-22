// src/services/api.js
import axios from "axios";

// ✅ استفاده از Environment Variable
const getBaseURL = () => {
  // اول چک کن env variable هست یا نه
  if (process.env.REACT_APP_API_BASE_URL) {
    return `${process.env.REACT_APP_API_BASE_URL}/api/`;
  }

  // برای development محلی
  if (
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1"
  ) {
    return "http://localhost:8000/api/";
  }

  // برای production - از همون دامنه استفاده کن
  return `${window.location.origin}/api/`;
};

const API_BASE_URL = getBaseURL();

// ساخت اینستنس axios
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// ست کردن هدر پیش‌فرض اگر توکن موجود است
const token = localStorage.getItem("access_token");
if (token) {
  api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
}

// اینترسپتور برای Request - اطمینان از وجود توکن در هر درخواست
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// اینترسپتور مدیریت 401 و رفرش توکن
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refresh = localStorage.getItem("refresh_token");

      if (refresh) {
        try {
          // ✅ استفاده از URL پویا برای refresh token
          const refreshURL =
            API_BASE_URL.replace("/api/", "") + "/api/token/refresh/";
          const { data } = await axios.post(refreshURL, { refresh });

          // ذخیره توکن جدید
          localStorage.setItem("access_token", data.access);

          // آپدیت هدر پیش‌فرض
          api.defaults.headers.common[
            "Authorization"
          ] = `Bearer ${data.access}`;

          // آپدیت هدر درخواست قبلی
          originalRequest.headers.Authorization = `Bearer ${data.access}`;

          // اجرای دوباره درخواست قبلی
          return api(originalRequest);
        } catch (refreshError) {
          // پاک کردن توکن‌ها
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");

          alert("نشست منقضی شده است. لطفاً دوباره وارد شوید.");
          window.location.href = "/login";
          return Promise.reject(refreshError);
        }
      } else {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");

        alert("توکن Refresh موجود نیست. لطفاً دوباره وارد شوید.");
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;
