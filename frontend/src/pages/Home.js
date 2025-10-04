import { Box, List, ListItem, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import HealingIcon from "@mui/icons-material/Healing";
import LocalPharmacyIcon from "@mui/icons-material/LocalPharmacy";
import FeedbackIcon from "@mui/icons-material/Feedback";
import ArticleIcon from "@mui/icons-material/Article";

export default function Home() {
  const links = [
    { path: "/daily-log", label: "گزارش روزانه", icon: <CalendarMonthIcon /> },
    { path: "/therapy", label: "تراپی", icon: <HealingIcon /> },
    { path: "/medications", label: "داروها", icon: <LocalPharmacyIcon /> },
    { path: "/feedback", label: "فیدبک", icon: <FeedbackIcon /> },
    { path: "/blogs", label: "وبلاگ", icon: <ArticleIcon /> },
  ];

  return (
    <Box sx={{ p: "16px" }}>
      <Typography sx={{ fontSize: "22px", fontWeight: "bold", mb: 2 }}>
        صفحه اصلی
      </Typography>

      <List
        sx={{
          display: "flex",
          gap: "10px",
          px: 4,
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        {links.map((link) => (
          <ListItem
            key={link.path}
            sx={{
              bgcolor: "primary.main",
              borderRadius: "4px",
              px: 2,
              py: 1,
              color: "#fff",
              width: "auto",
              "&:hover": { bgcolor: "primary.dark" },
              textAlign: "center",
              display: "flex",
              alignItems: "center",
              justifyContent: "start",
              gap: 1,
            }}
            component={Link}
            to={link.path}
          >
            <Box
              sx={{
                display: "flex",
                justifyContent: "start",
                minWidth: "120px",
                gap: 2,
              }}
            >
              {link.icon}
              <Typography sx={{ mt: 0.5, fontSize: "16px" }}>
                {link.label}
              </Typography>
            </Box>
          </ListItem>
        ))}
      </List>
    </Box>
  );
}
