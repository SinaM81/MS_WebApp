// src/context/AuthContext.js

import React, { createContext, useState, useContext, useEffect } from "react";
import api from "../Services/api";
// تغییر ۱: ایمپورت کردن اینستنس `api` به جای `axios` خام

// 1. ساخت Context
const AuthContext = createContext(null);

// 2. ساخت Provider Component
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  // تغییر ۲: نام کلید توکن را با services/api.js یکسان می‌کنیم
  const [accessToken, setAccessToken] = useState(
    localStorage.getItem("access_token") || null
  );
  const [isLoading, setIsLoading] = useState(true);

  // این useEffect فقط یک بار در زمان بالا آمدن برنامه اجرا می‌شود
  useEffect(() => {
    const fetchCurrentUser = async () => {
      // تغییر ۲ (ادامه): از کلید یکسان برای خواندن استفاده می‌کنیم
      const token = localStorage.getItem("access_token");

      if (token) {
        // هدر را برای اینستنس `api` تنظیم می‌کنیم
        api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
        try {
          // تغییر ۳: استفاده از `api` که baseURL صحیح دارد
          const response = await api.get("me/");
          setUser(response.data);
          localStorage.setItem("patient_id", response.data.id); // بعد از setUser در fetchCurrentUser
        } catch (error) {
          console.error("Token is invalid, logging out.", error);
          logout();
        }
      }
      setIsLoading(false);
    };

    fetchCurrentUser();
  }, []);

  const login = async (phoneNumber, password) => {
    try {
      // تغییر ۴: استفاده از `api` و حذف آدرس‌های هاردکد شده
      const response = await api.post("login/", {
        phone_number: phoneNumber,
        password: password,
      });

      const { access, refresh } = response.data;

      // تغییر ۲ (ادامه): ذخیره با نام کلید یکسان
      localStorage.setItem("access_token", access);
      localStorage.setItem("refresh_token", refresh);

      // هدر پیش‌فرض `api` را برای درخواست‌های آینده تنظیم کن
      api.defaults.headers.common["Authorization"] = `Bearer ${access}`;
      setAccessToken(access);

      // با اینستنس `api` اطلاعات کاربر را بگیر
      const userResponse = await api.get("me/");
      setUser(userResponse.data);
      localStorage.setItem("patient_id", userResponse.data.id); // بعد از setUser در login
      return userResponse.data;
    } catch (error) {
      console.error("Login failed!", error);
      logout(); // در صورت خطا، تابع logout همه چیز را پاک می‌کند
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    setAccessToken(null);
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");

    // هدر سراسری اینستنس `api` را حذف کن
    delete api.defaults.headers.common["Authorization"];
  };

  const value = {
    user,
    accessToken,
    isLoading,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// 3. ساخت یک Custom Hook برای استفاده آسان
export const useAuth = () => {
  return useContext(AuthContext);
};
