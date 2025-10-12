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

function App() {
  return (
    // دیگر نیازی به <Router> در اینجا نیست
    <Routes>
      <Route element={<Layout />}>
        {/* مسیرهای عمومی */}
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />

        {/* مسیرهای محافظت شده */}
        <Route element={<ProtectedRoute />}>
          <Route path="/daily-log" element={<DailyLogs />} />
          <Route path="/" element={<Home />} />
          <Route path="/blogs" element={<BlogCategories />} />
          <Route path="/blogs/:slug" element={<BlogList />} />
          <Route path="/blogs/:slug/:id" element={<BlogDetail />} />
          <Route path="/complete-profile" element={<CompleteProfile />} />
          <Route path="/therapy" element={<Therapy />} />
          <Route path="/medications" element={<Medication />} />
          <Route path="/feedback" element={<FeedBack />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
