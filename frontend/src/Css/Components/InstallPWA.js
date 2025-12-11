import React, { useEffect, useState } from "react";
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Box,
  IconButton,
} from "@mui/material";
import InstallMobileIcon from "@mui/icons-material/InstallMobile";
import CloseIcon from "@mui/icons-material/Close";
import GetAppIcon from "@mui/icons-material/GetApp";

function InstallPWA() {
  const [supportsPWA, setSupportsPWA] = useState(false);
  const [promptInstall, setPromptInstall] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showDialog, setShowDialog] = useState(false);

  useEffect(() => {
    // چک کردن نصب بودن اپ
    if (window.matchMedia("(display-mode: standalone)").matches) {
      setIsInstalled(true);
      return;
    }

    // چک کردن iOS
    const isIOS =
      /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

    if (isIOS) {
      // برای iOS که beforeinstallprompt ندارد
      const isInStandaloneMode =
        "standalone" in window.navigator && window.navigator.standalone;
      if (!isInStandaloneMode) {
        // نمایش راهنمای دستی برای iOS بعد از 3 ثانیه
        setTimeout(() => {
          setSupportsPWA(true);
          setShowDialog(true);
        }, 3000);
      }
    } else {
      // برای Android و Chrome دسکتاپ
      const handler = (e) => {
        e.preventDefault();
        setSupportsPWA(true);
        setPromptInstall(e);
        // نمایش با تاخیر 2 ثانیه
        setTimeout(() => setShowDialog(true), 2000);
      };

      window.addEventListener("beforeinstallprompt", handler);

      return () => window.removeEventListener("beforeinstallprompt", handler);
    }
  }, []);

  const handleInstallClick = async () => {
    if (!promptInstall) {
      // برای iOS راهنمای دستی
      alert(
        'برای نصب: \n1. دکمه Share را بزنید\n2. گزینه "Add to Home Screen" را انتخاب کنید'
      );
      setShowDialog(false);
      return;
    }

    promptInstall.prompt();
    const result = await promptInstall.userChoice;

    if (result.outcome === "accepted") {
      console.log("✅ نصب با موفقیت انجام شد");
      localStorage.setItem("pwa-installed", "true");
    } else {
      console.log("❌ کاربر نصب را رد کرد");
    }

    setShowDialog(false);
    setPromptInstall(null);
  };

  const handleClose = () => {
    setShowDialog(false);
    // ذخیره که کاربر بسته تا دوباره نشون ندیم
    sessionStorage.setItem("pwa-prompt-dismissed", "true");
  };

  // اگر قبلا بسته شده در این session، نشون نده
  if (sessionStorage.getItem("pwa-prompt-dismissed")) {
    return null;
  }

  if (!supportsPWA || isInstalled) return null;

  return (
    <Dialog
      open={showDialog}
      onClose={handleClose}
      PaperProps={{
        sx: {
          borderRadius: 3,
          maxWidth: 340,
          mx: 2,
        },
      }}
    >
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          pb: 1,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <InstallMobileIcon sx={{ color: "#F87B1B" }} />
          <Typography variant="h6" component="span">
            نصب اپلیکیشن
          </Typography>
        </Box>
        <IconButton size="small" onClick={handleClose}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent>
        <Box sx={{ textAlign: "center", py: 1 }}>
          <GetAppIcon sx={{ fontSize: 48, color: "#F87B1B", mb: 2 }} />
          <Typography variant="body2" sx={{ mb: 2 }}>
            MS Mate را روی گوشی خود نصب کنید و به‌راحتی و بدون نیاز به مرورگر به
            آن دسترسی داشته باشید
          </Typography>
          <Typography variant="caption" color="text.secondary">
            • دسترسی سریع از صفحه اصلی
            <br />
            • عملکرد آفلاین
            <br />• دریافت نوتیفیکیشن
          </Typography>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={handleClose} color="inherit" size="small">
          بعداً
        </Button>
        <Button
          onClick={handleInstallClick}
          variant="contained"
          size="small"
          sx={{
            backgroundColor: "#F87B1B",
            "&:hover": {
              backgroundColor: "#E86A0A",
            },
          }}
          startIcon={<GetAppIcon />}
        >
          نصب کن
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default InstallPWA;
