// components/QuickAccessCard.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import { Box, Card, Typography, Tooltip } from "@mui/material";
import {
  Assignment,
  MedicalServices,
  Psychology,
  Article,
  History,
} from "@mui/icons-material";

const QuickAccessCard = () => {
  const navigate = useNavigate();

  const menuItems = [
    {
      id: 1,
      title: "گزارش روزانه",
      icon: Assignment,
      path: "/daily-log",
      color: "#FF6B6B",
      bgcolor: "#FFE5E5",
    },
    {
      id: 2,
      title: "تاریخچه",
      icon: History,
      path: "/daily-logs-history",
      color: "#9B59B6",
      bgcolor: "#F3E5F5",
    },
    {
      id: 3,
      title: "داروها",
      icon: MedicalServices,
      path: "/medications",
      color: "#4ECDC4",
      bgcolor: "#E3F9F8",
    },
    {
      id: 4,
      title: "تراپی",
      icon: Psychology,
      path: "/therapy",
      color: "#95E1D3",
      bgcolor: "#EAFAF8",
    },
    {
      id: 5,
      title: "وبلاگ",
      icon: Article,
      path: "/blogs",
      color: "#A8E6CF",
      bgcolor: "#F0FAF4",
    },
  ];

  return (
    <Box
      sx={{
        width: "100%",
        height: { xs: 200, md: 420 },
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
      }}
    >
      {/* Main White Card */}
      <Card
        sx={{
          width: "100%",
          height: { xs: 130, md: 200 },
          borderRadius: 3,
          boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
          background: "#FFFFFF",
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "visible",
        }}
      >
        <Typography
          variant="h5"
          sx={{
            color: "#9CA3AF",
            fontWeight: 300,
            fontSize: { xs: "1.2rem", md: "1.5rem" },
            textAlign: "center",
            userSelect: "none",
            position: "absolute",
            top: "30%",
          }}
        >
          دسترسی سریع
        </Typography>

        {/* Floating Icons Container */}
        <Box
          sx={{
            position: "absolute",
            bottom: { xs: -30, md: -40 },
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            gap: { xs: 1, sm: 1.5, md: 2.5 },
            width: "95%",
            justifyContent: "center",
          }}
        >
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Tooltip
                key={item.id}
                title={item.title}
                arrow
                placement="bottom"
              >
                <Box
                  onClick={() => navigate(item.path)}
                  sx={{
                    cursor: "pointer",
                    transition: "all 0.3s ease",
                    "&:hover": {
                      transform: "translateY(-8px)",
                      "& .icon-container": {
                        boxShadow: `0 12px 28px ${item.color}40`,
                        transform: "scale(1.1)",
                      },
                    },
                  }}
                >
                  {/* Icon Container */}
                  <Box
                    className="icon-container"
                    sx={{
                      width: { xs: 50, sm: 60, md: 80 },
                      height: { xs: 50, sm: 60, md: 80 },
                      borderRadius: "50%",
                      background: `linear-gradient(135deg, ${item.bgcolor} 0%, white 100%)`,
                      boxShadow: `0 8px 20px ${item.color}20`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transition: "all 0.3s ease",
                      border: `3px solid white`,
                    }}
                  >
                    <Icon
                      sx={{
                        fontSize: { xs: 22, sm: 26, md: 35 },
                        color: item.color,
                      }}
                    />
                  </Box>

                  {/* Title */}
                  <Typography
                    sx={{
                      mt: 1,
                      fontSize: { xs: "0.6rem", sm: "0.7rem", md: "0.85rem" },
                      fontWeight: 500,
                      color: "#64748B",
                      textAlign: "center",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {item.title}
                  </Typography>
                </Box>
              </Tooltip>
            );
          })}
        </Box>
      </Card>
    </Box>
  );
};

export default QuickAccessCard;
