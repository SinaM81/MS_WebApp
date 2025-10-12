// src/services/api.js
import axios from "axios";

// ساخت اینستنس axios
const api = axios.create({
  baseURL: "http://localhost:8000/api/",
});

// ست کردن هدر پیش‌فرض اگر توکن موجود است
const token = localStorage.getItem("access_token");
if (token) {
  api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
}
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
          const { data } = await axios.post(
            "http://localhost:8000/api/token/refresh/",
            { refresh }
          );

          // ذخیره توکن جدید
          localStorage.setItem("access_token", data.access);

          // آپدیت هدر درخواست قبلی
          originalRequest.headers.Authorization = `Bearer ${data.access}`;

          // اجرای دوباره درخواست قبلی
          return api(originalRequest);
        } catch (refreshError) {
          alert("نشست منقضی شده است. لطفاً دوباره وارد شوید.");
          window.location.href = "/login";
          return Promise.reject(refreshError);
        }
      } else {
        alert("توکن Refresh موجود نیست. لطفاً دوباره وارد شوید.");
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;
