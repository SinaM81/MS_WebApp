import { useState } from "react";
import { Container, Box } from "@mui/material";
import { motion } from "framer-motion";
import HeroSection from "../../Css/Components/Therapy/HeroSection";
import TestCategories from "../../Css/Components/Therapy/TestCategories";
import ExerciseSection from "../../Css/Components/Exercises/ExerciseSection";

const Therapy = () => {
  const [refreshKey, setRefreshKey] = useState(0);

  // برای refresh کردن کامپوننت‌ها در صورت نیاز
  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 2, sm: 3, md: 4 } }}>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
          {/* Hero Section - آمار کاربر */}
          <HeroSection key={`hero-${refreshKey}`} />

          <TestCategories onTestComplete={handleRefresh} />

          <ExerciseSection />

          {/* فعالیت‌های اخیر */}
          {/* <RecentActivity key={`activity-${refreshKey}`} /> */}
        </Box>
      </motion.div>
    </Container>
  );
};

export default Therapy;
