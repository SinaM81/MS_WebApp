// components/Layout/Layout.jsx
import { useState, useEffect } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Badge,
  Avatar,
  Menu,
  MenuItem,
  Container,
  Button,
  Divider,
  useMediaQuery,
  useTheme,
  BottomNavigation,
  BottomNavigationAction,
  Paper,
  ListItemIcon,
} from "@mui/material";
import {
  Notifications as NotificationsIcon,
  Logout as LogoutIcon,
  Dashboard as DashboardIcon,
  Assignment as AssignmentIcon,
  Healing as HealingIcon,
  LocalPharmacy as LocalPharmacyIcon,
  Article as ArticleIcon,
  Home as HomeIcon,
} from "@mui/icons-material";
import { useAuth } from "../Contexts/AuthContext";
import { MS_COLORS } from "../utils/Constant";

const navigationItems = [
  { path: "/", label: "خانه", icon: <HomeIcon /> },
  { path: "/daily-log", label: "گزارش روزانه", icon: <AssignmentIcon /> },
  { path: "/therapy", label: "تراپی", icon: <HealingIcon /> },
  { path: "/medications", label: "داروها", icon: <LocalPharmacyIcon /> },
  { path: "/blogs", label: "وبلاگ", icon: <ArticleIcon /> },
];

export default function Layout() {
  const [anchorEl, setAnchorEl] = useState(null);
  const [notificationAnchor, setNotificationAnchor] = useState(null);
  const [bottomNavValue, setBottomNavValue] = useState(0);

  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  // Sync bottom navigation with current route
  useEffect(() => {
    const currentIndex = navigationItems.findIndex(
      (item) => item.path === location.pathname
    );
    if (currentIndex !== -1) {
      setBottomNavValue(currentIndex);
    }
  }, [location.pathname]);

  const handleProfileMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleNotificationOpen = (event) => {
    setNotificationAnchor(event.currentTarget);
  };

  const handleNotificationClose = () => {
    setNotificationAnchor(null);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleBottomNavChange = (event, newValue) => {
    setBottomNavValue(newValue);
    navigate(navigationItems[newValue].path);
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
        bgcolor: "#f5f5f7",
      }}
    >
      {/* AppBar */}
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          bgcolor: "white",
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <Toolbar>
          {/* Logo/Title - Always visible */}
          <Typography
            variant="h6"
            sx={{
              flexGrow: isMobile ? 1 : 0,
              fontWeight: "bold",
              color: MS_COLORS.primary,
              fontSize: { xs: "1.1rem", md: "1.25rem" },
            }}
          >
            MS Mate
          </Typography>

          {/* Desktop Navigation - Hidden on mobile */}
          {!isMobile && (
            <Box sx={{ display: "flex", gap: 1, mx: 3 }}>
              {navigationItems.map((item) => (
                <Button
                  key={item.path}
                  startIcon={item.icon}
                  onClick={() => navigate(item.path)}
                  sx={{
                    color:
                      location.pathname === item.path
                        ? MS_COLORS.primary
                        : MS_COLORS.secondary,
                    bgcolor:
                      location.pathname === item.path
                        ? MS_COLORS.primaryBg
                        : "transparent",
                    fontWeight:
                      location.pathname === item.path ? "bold" : "normal",
                    "&:hover": {
                      bgcolor: MS_COLORS.primaryBg,
                    },
                  }}
                >
                  {item.label}
                </Button>
              ))}
            </Box>
          )}

          {!isMobile && <Box sx={{ flexGrow: 1 }} />}

          {/* Notifications */}
          <IconButton
            onClick={handleNotificationOpen}
            sx={{
              color: MS_COLORS.secondary,
              mr: 1,
            }}
          >
            <Badge badgeContent={2} color="error">
              <NotificationsIcon />
            </Badge>
          </IconButton>

          {/* User Menu */}
          <IconButton onClick={handleProfileMenuOpen}>
            <Avatar
              sx={{
                bgcolor: MS_COLORS.primary,
                width: { xs: 32, md: 35 },
                height: { xs: 32, md: 35 },
              }}
            >
              {user?.first_name?.charAt(0)}
            </Avatar>
          </IconButton>

          {/* Profile Menu */}
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
            anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
          >
            <Box sx={{ px: 2, py: 1 }}>
              <Typography variant="body2" fontWeight="bold">
                {user?.first_name} {user?.last_name}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {user?.email}
              </Typography>
            </Box>
            <Divider />
            <MenuItem onClick={handleLogout}>
              <ListItemIcon>
                <LogoutIcon fontSize="small" color="error" />
              </ListItemIcon>
              <Typography color="error">خروج</Typography>
            </MenuItem>
          </Menu>

          {/* Notifications Menu */}
          <Menu
            anchorEl={notificationAnchor}
            open={Boolean(notificationAnchor)}
            onClose={handleNotificationClose}
            anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
          >
            <Box sx={{ p: 2, minWidth: 250 }}>
              <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                اعلان‌ها
              </Typography>
              <Divider sx={{ my: 1 }} />
              <Typography variant="body2" color="text.secondary" sx={{ py: 1 }}>
                یادآوری: زمان مصرف دارو
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ py: 1 }}>
                آزمون جدید در دسترس است
              </Typography>
            </Box>
          </Menu>
        </Toolbar>
      </AppBar>

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          pt: { xs: 7, md: 8 }, // Less padding on mobile
          px: { xs: 1, sm: 2, md: 3 },
          pb: { xs: 8, md: 3 }, // Extra padding bottom for mobile (for bottom nav)
        }}
      >
        <Container maxWidth="xl">
          <Outlet />
        </Container>
      </Box>

      {/* Mobile Bottom Navigation */}
      {isMobile && (
        <Paper
          sx={{
            position: "fixed",
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 1000,
            borderTop: "1px solid",
            borderColor: "divider",
          }}
          elevation={3}
        >
          <BottomNavigation
            showLabels
            value={bottomNavValue}
            onChange={handleBottomNavChange}
            sx={{
              "& .MuiBottomNavigationAction-root": {
                minWidth: "auto",
                padding: "6px 0",
                color: MS_COLORS.secondary,
                "&.Mui-selected": {
                  color: MS_COLORS.primary,
                },
              },
              "& .MuiBottomNavigationAction-label": {
                fontSize: "0.7rem",
                "&.Mui-selected": {
                  fontSize: "0.75rem",
                  fontWeight: "bold",
                },
              },
            }}
          >
            {navigationItems.map((item, index) => (
              <BottomNavigationAction
                key={item.path}
                label={item.label}
                icon={item.icon}
              />
            ))}
          </BottomNavigation>
        </Paper>
      )}
    </Box>
  );
}
