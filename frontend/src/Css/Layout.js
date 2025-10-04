import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import {
  Box,
  BottomNavigation,
  BottomNavigationAction,
  Paper,
  useMediaQuery,
} from "@mui/material";
import HomeIcon from "@mui/icons-material/Home";
import ArticleIcon from "@mui/icons-material/Article";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import HealingIcon from "@mui/icons-material/Healing";
import LocalPharmacyIcon from "@mui/icons-material/LocalPharmacy";
import FeedbackIcon from "@mui/icons-material/Feedback";

const links = [
  { path: "/", label: "خانه", icon: <HomeIcon /> },
  { path: "/daily-log", label: "گزارش روزانه", icon: <CalendarMonthIcon /> },
  { path: "/therapy", label: "تراپی", icon: <HealingIcon /> },
  { path: "/medications", label: "داروها", icon: <LocalPharmacyIcon /> },
  { path: "/feedback", label: "فیدبک", icon: <FeedbackIcon /> },
  { path: "/blogs", label: "وبلاگ", icon: <ArticleIcon /> },
];

function MobilelayoutContent() {
  const [value, setValue] = useState(0);
  const navigate = useNavigate();

  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100vh" }}>
      <Box sx={{ flex: 1, overflowY: "auto", pb: 7 }}>
        <Outlet />
      </Box>
      <Paper
        sx={{ position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 1000 }}
        elevation={3}
      >
        <BottomNavigation
          value={value}
          onChange={(event, newValue) => {
            setValue(newValue);
            navigate(links[newValue].path);
          }}
          showLabels
        >
          {links.map((link) => (
            <BottomNavigationAction
              key={link.path}
              label={link.label}
              icon={link.icon}
            />
          ))}
        </BottomNavigation>
      </Paper>
    </Box>
  );
}

function DesktopLayoutContent() {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        bgcolor: "#f5f5f5",
      }}
    >
      <Box
        sx={{
          width: "100vw",
          bgcolor: "primary.main",
          color: "white",
          p: 2,
          display: "flex",
          gap: 2,
        }}
      >
        {links.map((link) => (
          <Box
            key={link.path}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 0.5,
              cursor: "pointer",
              "&:hover": { textDecoration: "underline" },
            }}
            onClick={() => (window.location.href = link.path)}
          >
            {link.icon}
            {link.label}
          </Box>
        ))}
      </Box>
      <Box sx={{ flex: 1, overflowY: "auto", p: 2 }}>
        <Outlet />
      </Box>
    </Box>
  );
}

export default function Layout() {
  const isMobile = useMediaQuery("(max-width:900px)");
  return isMobile ? <MobilelayoutContent /> : <DesktopLayoutContent />;
}
