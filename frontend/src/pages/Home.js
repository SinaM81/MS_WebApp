// components/Home.jsx
import React from "react";
import { Box, Container, useMediaQuery, useTheme } from "@mui/material";
import TestResultCard from "../Css/Components/TestResultCard";
import QuickAccessCard from "../Css/Components/QuickAccessCard";
import MedicationReminder from "../Css/Components/MedicationReminder";

export default function Home() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #F5F7FA 0%, #E8ECF3 100%)",
        py: { xs: 2, md: 3 },
      }}
    >
      <Container
        maxWidth="xl"
        sx={{
          px: { xs: 2, sm: 3, md: 4 },
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            gap: { xs: 3, md: 3 },
            alignItems: "stretch",
            justifyContent: "space-between",
          }}
        >
          {/* بخش چپ - نتیجه آخرین آزمون (30%) */}
          <Box
            sx={{
              flex: { xs: "1 1 100%", md: "0 0 30%" },
              minWidth: { md: 300 },
              maxWidth: { md: 400 },
              order: { xs: 2, md: 1 },
            }}
          >
            <TestResultCard />
          </Box>

          {/* بخش وسط - دسترسی سریع (40%) */}
          <Box
            sx={{
              flex: { xs: "1 1 100%", md: "0 0 40%" },
              minWidth: { md: 350 },
              maxWidth: { md: 500 },
              order: { xs: 1, md: 2 },
            }}
          >
            <QuickAccessCard />
          </Box>

          {/* بخش راست - یادآور داروها (30%) */}
          <Box
            sx={{
              flex: { xs: "1 1 100%", md: "0 0 30%" },
              minWidth: { md: 300 },
              maxWidth: { md: 400 },
              order: { xs: 3, md: 3 },
            }}
          >
            <MedicationReminder />
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
