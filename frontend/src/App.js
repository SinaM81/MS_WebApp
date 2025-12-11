import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import BlogCategories from "./pages/Blogs/BlogCategories";
import BlogList from "./pages/Blogs/BlogList";
import BlogDetail from "./pages/Blogs/BlogDetail";
import Layout from "./Css/Layout";
import CompleteProfile from "./pages/Login/CompleteProfile";
import Register from "./pages/Login/Register";
import Login from "./pages/Login/Login";
import DailyLogs from "./pages/DailyLog/DailyLog";
import Therapy from "./pages/Therapy/Therapy";
import Medication from "./pages/Medications/Medication";
import FeedBack from "./pages/FeedBack/FeedBack";
import ProtectedRoute from "./Css/Components/ProtectedRoute";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFnsJalali } from "@mui/x-date-pickers/AdapterDateFnsJalali";
import TestCategories from "./Css/Components/Therapy/TestCategories";
import QuestionnaireDetail from "./Css/Components/Therapy/QuestionnaireDetail";
import QuestionnaireResponse from "./Css/Components/Therapy/QuestionnaireResponse";
import QuestionnaireHistory from "./Css/Components/Therapy/QuestionnaireHistory";
import QuestionnaireResult from "./Css/Components/Therapy/QuestionnaireResult";
import CategoryExercises from "./Css/Components/Exercises/CategoryExercise";
import AllExercises from "./Css/Components/Exercises/AllExercises";
import ExerciseDetail from "./Css/Components/Exercises/ExerciseDetail";
import InstallPWA from "./Css/Components/InstallPWA";
import DailyLogsHistory from "./pages/DailyLog/DailyLogsHistory";

function App() {
  return (
    <div className="App">
      <InstallPWA />
      <LocalizationProvider dateAdapter={AdapterDateFnsJalali}>
        <Routes>
          <Route element={<Layout />}>
            {/* مسیرهای عمومی */}
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />

            {/* مسیرهای محافظت شده */}
            <Route element={<ProtectedRoute />}>
              <Route path="/daily-log" element={<DailyLogs />} />
              <Route
                path="/daily-logs-history"
                element={<DailyLogsHistory />}
              />

              <Route path="/" element={<Home />} />
              <Route path="/blogs" element={<BlogCategories />} />
              <Route path="/blogs/:slug" element={<BlogList />} />
              <Route path="/blogs/:slug/:id" element={<BlogDetail />} />
              <Route path="/complete-profile" element={<CompleteProfile />} />

              {/* ✅ مسیرهای Therapy با ساختار صحیح */}
              <Route path="/therapy" element={<Therapy />} />
              <Route path="/therapy/tests" element={<TestCategories />} />
              <Route
                path="/therapy/questionnaire/:id"
                element={<QuestionnaireDetail />}
              />

              {/* ✅ مسیر response با پارامتر اختیاری */}
              <Route
                path="/therapy/questionnaire/:questionnaireId/response/:responseId?"
                element={<QuestionnaireResponse />}
              />
              <Route
                path="/therapy/questionnaire/:questionnaireId/response"
                element={<QuestionnaireResponse />}
              />
              <Route
                path="/therapy/history"
                element={<QuestionnaireHistory />}
              />
              <Route
                path="/exercises/category/:categoryId"
                element={<CategoryExercises />}
              />
              <Route path="/exercises" element={<AllExercises />} />
              <Route path="/exercises/:id" element={<ExerciseDetail />} />
              <Route
                path="/therapy/result/:responseId"
                element={<QuestionnaireResult />}
              />

              <Route path="/medications" element={<Medication />} />
              <Route path="/feedback" element={<FeedBack />} />
            </Route>
          </Route>
        </Routes>
      </LocalizationProvider>
    </div>
  );
}

export default App;
