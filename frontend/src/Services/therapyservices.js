// src/Services/therapyservices.js
import axios from "axios";

// ✅ پویا و آماده برای محیط‌های مختلف
const getApiBaseUrl = () => {
  if (process.env.REACT_APP_API_BASE_URL) {
    return process.env.REACT_APP_API_BASE_URL;
  }

  if (
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1"
  ) {
    return "http://127.0.0.1:8000";
  }

  return window.location.origin;
};

const API_BASE = getApiBaseUrl();

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor برای اضافه کردن token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    console.error("Request Error:", error);
    return Promise.reject(error);
  }
);

// Interceptor برای مدیریت خطاها
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// ============================================
// 🔧 توابع کمکی برای مدیریت Pagination
// ============================================

/**
 * استخراج آرایه از Response (مدیریت Pagination)
 * @param {any} data - داده دریافتی از API
 * @returns {Array} - آرایه نتایج
 */
const parseResponse = (data) => {
  if (Array.isArray(data)) {
    return data;
  }
  if (data && Array.isArray(data.results)) {
    return data.results;
  }
  return [];
};

/**
 * دریافت تمام صفحات یک endpoint پیجینیت شده
 * @param {string} url - آدرس اولیه API
 * @param {object} params - پارامترهای query
 * @returns {Promise<Array>} - آرایه کامل همه نتایج
 */
const fetchAllPages = async (url, params = {}) => {
  let allResults = [];
  let nextUrl = url;
  let isFirstRequest = true;

  while (nextUrl) {
    try {
      let response;

      if (isFirstRequest) {
        // درخواست اول با پارامترها
        response = await api.get(nextUrl, { params });
        isFirstRequest = false;
      } else {
        // درخواست‌های بعدی - URL کامل از next
        response = await api.get(nextUrl);
      }

      const data = response.data;

      // اگر paginated است
      if (data && Array.isArray(data.results)) {
        allResults = [...allResults, ...data.results];

        // URL صفحه بعد
        if (data.next) {
          // استخراج path از URL کامل
          const urlObj = new URL(data.next);
          nextUrl = urlObj.pathname + urlObj.search;
        } else {
          nextUrl = null;
        }
      }
      // اگر آرایه مستقیم است
      else if (Array.isArray(data)) {
        allResults = data;
        nextUrl = null;
      }
      // فرمت غیرمنتظره
      else {
        console.warn("Unexpected response format:", data);
        nextUrl = null;
      }
    } catch (error) {
      console.error("Error fetching page:", error);
      nextUrl = null;
    }
  }

  return allResults;
};

/**
 * استخراج Response با metadata برای Pagination
 */
const parsePaginatedResponse = (data) => {
  if (Array.isArray(data)) {
    return {
      results: data,
      count: data.length,
      next: null,
      previous: null,
    };
  }
  return {
    results: data?.results || [],
    count: data?.count || 0,
    next: data?.next || null,
    previous: data?.previous || null,
  };
};

// ============================================
// 🎯 Therapy Service
// ============================================

export const therapyService = {
  // === Questionnaires ===

  /**
   * دریافت لیست پرسشنامه‌ها
   */
  getQuestionnaires: async () => {
    const response = await api.get("/api/therapy/questionnaires/");
    return {
      ...response,
      data: parseResponse(response.data),
    };
  },

  /**
   * دریافت جزئیات یک پرسشنامه
   */
  getQuestionnaireDetail: async (id) => {
    return api.get(`/api/therapy/questionnaires/${id}/`);
  },

  /**
   * شروع پاسخ‌دهی به پرسشنامه
   */
  startQuestionnaire: async (questionnaireId) => {
    const response = await api.post(
      `/api/therapy/questionnaires/${questionnaireId}/start-response/`
    );
    // نرمال‌سازی: استخراج response.id از ساختار تودرتو
    if (response.data?.response?.id) {
      return {
        ...response,
        data: {
          ...response.data.response,
          message: response.data.message,
        },
      };
    }
    return response;
  },

  // === Questions ===

  /**
   * ⭐ دریافت همه سوالات یک پرسشنامه (با مدیریت Pagination)
   * این تابع همه صفحات را fetch می‌کند
   */
  getQuestionnaireQuestions: async (questionnaireId) => {
    console.log(
      `📥 Fetching all questions for questionnaire ${questionnaireId}...`
    );

    const allQuestions = await fetchAllPages("/api/therapy/questions/", {
      questionnaire: questionnaireId,
    });

    console.log(`✅ Fetched ${allQuestions.length} questions total`);

    // برگرداندن در فرمت مشابه response اصلی
    return {
      data: allQuestions,
    };
  },

  /**
   * دریافت سوالات با Pagination info (برای نمایش صفحه‌بندی)
   */
  getQuestionnaireQuestionsPaginated: async (questionnaireId, page = 1) => {
    const response = await api.get("/api/therapy/questions/", {
      params: { questionnaire: questionnaireId, page },
    });
    return {
      ...response,
      data: parsePaginatedResponse(response.data),
    };
  },

  // === Responses ===

  /**
   * دریافت جزئیات یک Response
   */
  getResponseDetail: async (responseId) => {
    return api.get(`/api/therapy/responses/${responseId}/`);
  },

  /**
   * ارسال پاسخ یک سوال
   */
  submitAnswer: async (responseId, questionId, score) => {
    console.log("Submitting answer - Request Data:", {
      responseId,
      questionId,
      score,
      url: `/api/therapy/responses/${responseId}/submit-answer/`,
    });

    try {
      const response = await api.post(
        `/api/therapy/responses/${responseId}/submit-answer/`,
        {
          question_id: parseInt(questionId),
          score: parseInt(score),
        }
      );
      console.log("Submit answer successful:", response.data);
      return response;
    } catch (error) {
      console.error("Submit answer error - Full details:", {
        status: error.response?.status,
        data: error.response?.data,
        headers: error.response?.headers,
      });
      throw error;
    }
  },

  /**
   * ارسال چند پاسخ همزمان
   */
  submitBulkAnswers: async (responseId, answers) => {
    return api.post(`/api/therapy/responses/${responseId}/submit-bulk/`, {
      answers: answers,
    });
  },

  /**
   * تکمیل پرسشنامه
   */
  completeResponse: async (responseId) => {
    console.log("🔵 Calling completeResponse with ID:", responseId);

    try {
      const response = await api.post(
        `/api/therapy/responses/${responseId}/complete/`
      );
      console.log("🟢 completeResponse Success:", response.data);
      return response;
    } catch (error) {
      console.error("🔴 completeResponse Failed:");
      console.error("Status:", error.response?.status);
      console.error("Data:", error.response?.data);

      // اگر Backend پیام خطا فرستاده، آن را log کن
      if (error.response?.data) {
        console.error(
          "Server Error Message:",
          JSON.stringify(error.response.data, null, 2)
        );
      }

      throw error;
    }
  },

  /**
   * دریافت پیشرفت پاسخ‌دهی
   */
  getResponseProgress: async (responseId) => {
    return api.get(`/api/therapy/responses/${responseId}/progress/`);
  },

  // === User History ===

  /**
   * دریافت تاریخچه کاربر
   */
  getUserHistory: async () => {
    const response = await api.get("/api/therapy/responses/");
    return {
      ...response,
      data: parseResponse(response.data),
    };
  },

  /**
   * دریافت آمار کاربر
   */
  getUserStatistics: async () => {
    return api.get("/api/therapy/responses/statistics/");
  },

  /**
   * دریافت تاریخچه یک پرسشنامه خاص
   */
  getQuestionnaireHistory: async (questionnaireId) => {
    const response = await api.get(
      `/api/therapy/questionnaires/${questionnaireId}/history/`
    );
    return {
      ...response,
      data: parseResponse(response.data),
    };
  },
};

export default therapyService;
