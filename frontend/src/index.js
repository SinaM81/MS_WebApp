import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import reportWebVitals from "./reportWebVitals";
import "./Css/Fonts/Font.css";
import { ThemeProvider } from "@mui/material/styles";
import theme from "./Css/theme";
import { CacheProvider } from "@emotion/react";
import createCache from "@emotion/cache";
import rtlPlugin from "stylis-plugin-rtl";
import { prefixer } from "stylis";
import { CssBaseline } from "@mui/material";
import { AuthProvider } from "./Contexts/AuthContext";
import { BrowserRouter } from "react-router-dom";
// ✅ اضافه کردن import صحیح
import * as serviceWorkerRegistration from "./serviceWorkerRegistration";

const cacheRTL = createCache({
  key: "mui-rtl",
  stylisPlugins: [prefixer, rtlPlugin],
});

const root = ReactDOM.createRoot(document.getElementById("root"));

root.render(
  <React.StrictMode>
    <CacheProvider value={cacheRTL}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <BrowserRouter>
          <AuthProvider>
            <App />
          </AuthProvider>
        </BrowserRouter>
      </ThemeProvider>
    </CacheProvider>
  </React.StrictMode>
);

// ✅ استفاده صحیح از service worker
serviceWorkerRegistration.register({
  onSuccess: () => {
    console.log("✅ اپلیکیشن برای استفاده آفلاین آماده است!");
  },
  onUpdate: (registration) => {
    console.log("🔄 نسخه جدید در دسترس است!");
    // می‌توانید اینجا به کاربر اطلاع دهید
    const shouldUpdate = window.confirm(
      "نسخه جدیدی موجود است. آیا می‌خواهید به‌روزرسانی کنید؟"
    );
    if (shouldUpdate) {
      if (registration && registration.waiting) {
        registration.waiting.postMessage({ type: "SKIP_WAITING" });
      }
      window.location.reload();
    }
  },
});

reportWebVitals();
