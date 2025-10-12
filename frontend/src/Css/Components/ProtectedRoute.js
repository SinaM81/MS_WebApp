import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { Box, CircularProgress } from "@mui/material"; // برای نمایش لودینگ
import { useAuth } from "../../Contexts/AuthContext";

const ProtectedRoute = ({ children }) => {
  const auth = useAuth();

  // حالت اول: در حال بررسی وضعیت احراز هویت (مثلاً بعد از رفرش صفحه)
  if (auth.isLoading) {
    // یک لودینگ زیبا در مرکز صفحه نمایش بده
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  // حالت دوم: بررسی تمام شده و کاربر لاگین نکرده است
  if (!auth.user) {
    // کاربر را به صفحه لاگین هدایت کن
    return <Navigate to="/login" replace />;
  }

  // حالت سوم: کاربر لاگین کرده و مجاز به ورود است
  // کامپوننت فرزند (صفحه مورد نظر) را نمایش بده
  return children ? children : <Outlet />;
};

export default ProtectedRoute;
