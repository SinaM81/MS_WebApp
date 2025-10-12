import { Box, Button, List, ListItem, Typography } from "@mui/material";
import { Link, useNavigate } from "react-router-dom";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import HealingIcon from "@mui/icons-material/Healing";
import LocalPharmacyIcon from "@mui/icons-material/LocalPharmacy";
import FeedbackIcon from "@mui/icons-material/Feedback";
import ArticleIcon from "@mui/icons-material/Article";
import { useAuth } from "../Contexts/AuthContext";

export default function Home() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const links = [
    { path: "/daily-log", label: "گزارش روزانه", icon: <CalendarMonthIcon /> },
    { path: "/therapy", label: "تراپی", icon: <HealingIcon /> },
    { path: "/medications", label: "داروها", icon: <LocalPharmacyIcon /> },
    { path: "/feedback", label: "فیدبک", icon: <FeedbackIcon /> },
    { path: "/blogs", label: "وبلاگ", icon: <ArticleIcon /> },
  ];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <Box sx={{ p: "16px" }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 2,
        }}
      >
        <Typography sx={{ fontSize: "22px", fontWeight: "bold" }}>
          {user ? `${user.first_name} ${user.last_name}` : "صفحه اصلی"}
        </Typography>

        <Button
          variant="outlined"
          color="secondary"
          size="small"
          onClick={handleLogout}
          sx={{ fontWeight: "bold", borderRadius: "6px" }}
        >
          خروج
        </Button>
      </Box>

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
