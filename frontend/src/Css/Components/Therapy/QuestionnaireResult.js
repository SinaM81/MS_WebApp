import React, { useState, useEffect } from "react";
import {
  Container,
  Typography,
  Box,
  Card,
  Grid,
  CircularProgress,
  Alert,
  LinearProgress,
  Chip,
  Stack,
  Paper,
  Button,
} from "@mui/material";
import { CheckCircle, Warning, Error, ArrowBack } from "@mui/icons-material";
import { useNavigate, useParams } from "react-router-dom";
import therapyService from "../../../Services/therapyservices";

const QuestionnaireResult = () => {
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { responseId } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    fetchResponseDetail();
  }, [responseId]);

  const fetchResponseDetail = async () => {
    try {
      setLoading(true);
      const result = await therapyService.getResponseDetail(responseId);
      setResponse(result.data);
    } catch (err) {
      console.error("Error fetching response:", err);
      setError("مشکلی در دریافت اطلاعات پیش آمده");
    } finally {
      setLoading(false);
    }
  };

  // --- تحلیل نمره کل ---
  const getScoreAnalysis = (score) => {
    if (score <= 21)
      return {
        level: "خفیف",
        color: "#4caf50",
        icon: <CheckCircle color="success" />,
        desc: "سطح خستگی شما طبیعی است. وضعیت کلی خوب است!",
      };
    if (score <= 50)
      return {
        level: "متوسط",
        color: "#ff9800",
        icon: <Warning color="warning" />,
        desc: "میزان خستگی شما متوسط است. توصیه می‌شود استراحت و مدیریت استرس را جدی بگیرید.",
      };
    if (score <= 75)
      return {
        level: "شدید",
        color: "#f44336",
        icon: <Error color="error" />,
        desc: "خستگی شدید مشاهده می‌شود. نیاز به استراحت، تغذیه درست و احتمالاً مشورت با پزشک دارید.",
      };
    return {
      level: "خیلی شدید",
      color: "#d32f2f",
      icon: <Error color="error" />,
      desc: "سطح خستگی بسیار بالاست. توصیه می‌شود حتماً با متخصص مشورت کنید.",
    };
  };

  // --- تحلیل بخش‌ها ---
  const getCategoryAnalysis = (category, score) => {
    const data = {
      شناختی: {
        max: 40,
        thresholds: [10, 25],
        texts: ["عالی", "متوسط", "ضعیف"],
      },
      جسمی: {
        max: 36,
        thresholds: [9, 22],
        texts: ["خوب", "کمی خسته", "نیازمند استراحت"],
      },
      "روانی-اجتماعی": {
        max: 8,
        thresholds: [2, 5],
        texts: ["متعادل", "کمی مضطرب", "نیازمند حمایت روانی"],
      },
    };

    if (!data[category]) return null;
    const { max, thresholds, texts } = data[category];

    let level, color;
    if (score <= thresholds[0]) {
      level = texts[0];
      color = "#4caf50";
    } else if (score <= thresholds[1]) {
      level = texts[1];
      color = "#ff9800";
    } else {
      level = texts[2];
      color = "#f44336";
    }

    return { level, color, max, percentage: (score / max) * 100 };
  };

  // --- توصیه‌ها ---
  const getRecommendations = (totalScore, categoryScores) => {
    const recs = [];
    if (totalScore > 50)
      recs.push({
        title: "خستگی زیاد دارید 😴",
        tips: [
          "خواب شبانه حداقل 7 ساعت را حفظ کنید.",
          "ساعت مشخصی برای استراحت روزانه تعیین کنید.",
          "فعالیت بدنی سبک مثل پیاده‌روی روزانه کمک‌کننده است.",
        ],
      });
    if (categoryScores?.["روانی-اجتماعی"] > 5)
      recs.push({
        title: "فشار روانی بالاست 🧠",
        tips: [
          "با یک دوست یا مشاور صحبت کنید.",
          "در برنامه روزانه خود زمان استراحت ذهنی بگنجانید.",
          "فعالیت‌های آرامش‌بخش مثل موسیقی یا تنفس عمیق مفید است.",
        ],
      });
    if (recs.length === 0)
      recs.push({
        title: "وضعیت کلی خوب است ✅",
        tips: [
          "سبک زندگی متعادل خود را ادامه دهید.",
          "استراحت و تغذیه مناسب را فراموش نکنید.",
        ],
      });
    return recs;
  };

  if (loading)
    return (
      <Box sx={{ mt: 10, display: "flex", justifyContent: "center" }}>
        <CircularProgress />
      </Box>
    );
  if (error) return <Alert severity="error">{error}</Alert>;
  if (!response) return null;

  const totalScore = response.total_score || 0;
  const cat = response.category_scores || {};
  const main = getScoreAnalysis(totalScore);
  const recommendations = getRecommendations(totalScore, cat);

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 6 }}>
      <Button
        startIcon={<ArrowBack />}
        onClick={() => navigate(-1)}
        sx={{ mb: 2 }}
      >
        بازگشت
      </Button>

      <Card
        sx={{ p: 3, textAlign: "center", borderTop: `4px solid ${main.color}` }}
      >
        <Stack alignItems="center" gap={1}>
          {main.icon}
          <Typography variant="h6">امتیاز کل: {totalScore}</Typography>
          <Chip
            label={`خستگی ${main.level}`}
            sx={{ color: "#fff", backgroundColor: main.color }}
          />
          <Typography variant="body1" sx={{ mt: 1 }}>
            {main.desc}
          </Typography>
          <LinearProgress
            variant="determinate"
            value={(totalScore / 84) * 100}
            sx={{ width: "100%", mt: 2, height: 8, borderRadius: 4 }}
          />
        </Stack>
      </Card>

      <Box sx={{ mt: 4 }}>
        <Typography variant="h6" gutterBottom>
          🔍 تحلیل بخش‌ها
        </Typography>
        <Grid container spacing={2}>
          {Object.entries(cat).map(([key, score]) => {
            const info = getCategoryAnalysis(key, score);
            return (
              <Grid item xs={12} sm={4} key={key}>
                <Paper
                  sx={{
                    p: 2,
                    textAlign: "center",
                    borderTop: `3px solid ${info.color}`,
                  }}
                >
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                    {key}
                  </Typography>
                  <Typography variant="h5" sx={{ color: info.color }}>
                    {score}
                  </Typography>
                  <Typography variant="body2">{info.level}</Typography>
                  <LinearProgress
                    variant="determinate"
                    value={info.percentage}
                    sx={{ height: 6, borderRadius: 3, mt: 1 }}
                  />
                </Paper>
              </Grid>
            );
          })}
        </Grid>
      </Box>

      <Box sx={{ mt: 5 }}>
        <Typography variant="h6" gutterBottom>
          💡 توصیه‌ها
        </Typography>
        {recommendations.map((rec, idx) => (
          <Card key={idx} sx={{ p: 2, mt: 2 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              {rec.title}
            </Typography>
            <ul style={{ marginTop: "0.5rem" }}>
              {rec.tips.map((t, i) => (
                <li key={i}>
                  <Typography variant="body2">{t}</Typography>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </Box>
    </Container>
  );
};

export default QuestionnaireResult;
