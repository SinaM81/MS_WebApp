// src/services/exerciseService.js
import api from "./api";
import { buildUrl, parsePaginatedResponse, parseResponse } from "./apiHelper";

const exerciseService = {
  // ==================== Categories ====================

  /**
   * دریافت تمام دسته‌بندی‌ها
   */
  getCategories: async () => {
    try {
      const response = await api.get("/exercises/categories/");
      return parseResponse(response.data);
    } catch (error) {
      console.error("Error fetching categories:", error);
      throw error;
    }
  },

  /**
   * دریافت یک دسته‌بندی
   */
  getCategoryById: async (id) => {
    try {
      const response = await api.get(`/exercises/categories/${id}/`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching category ${id}:`, error);
      throw error;
    }
  },

  // ==================== Exercises ====================

  /**
   * دریافت تمام تمرین‌ها
   */
  getExercises: async (filters = {}) => {
    try {
      const url = buildUrl("/exercises/exercises/", filters);
      const response = await api.get(url);
      return parseResponse(response.data);
    } catch (error) {
      console.error("Error fetching exercises:", error);
      throw error;
    }
  },

  /**
   * دریافت تمرین‌ها با pagination
   */
  getExercisesPaginated: async (page = 1, pageSize = 10, filters = {}) => {
    try {
      const url = buildUrl("/exercises/exercises/", {
        page,
        page_size: pageSize,
        ...filters,
      });
      const response = await api.get(url);
      return parsePaginatedResponse(response.data);
    } catch (error) {
      console.error("Error fetching paginated exercises:", error);
      throw error;
    }
  },

  /**
   * دریافت یک تمرین
   */
  getExerciseById: async (id) => {
    try {
      const response = await api.get(`/exercises/exercises/${id}/`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching exercise ${id}:`, error);
      throw error;
    }
  },

  /**
   * دریافت تمرین‌های یک دسته‌بندی
   */
  getExercisesByCategory: async (categoryId) => {
    try {
      const response = await api.get(
        `/exercises/exercises/?category=${categoryId}`
      );
      return parseResponse(response.data);
    } catch (error) {
      console.error(
        `Error fetching exercises for category ${categoryId}:`,
        error
      );
      throw error;
    }
  },

  // ==================== Exercise Logs ====================

  /**
   * دریافت لاگ‌های تمرین
   */
  getExerciseLogs: async (filters = {}) => {
    try {
      const url = buildUrl("/exercises/logs/", filters);
      const response = await api.get(url);
      return parseResponse(response.data);
    } catch (error) {
      console.error("Error fetching exercise logs:", error);
      throw error;
    }
  },

  /**
   * ایجاد لاگ تمرین جدید
   */
  createExerciseLog: async (logData) => {
    try {
      const response = await api.post("/exercises/logs/", logData);
      return response.data;
    } catch (error) {
      console.error("Error creating exercise log:", error);
      throw error;
    }
  },

  /**
   * آپدیت لاگ تمرین
   */
  updateExerciseLog: async (id, logData) => {
    try {
      const response = await api.put(`/exercises/logs/${id}/`, logData);
      return response.data;
    } catch (error) {
      console.error(`Error updating exercise log ${id}:`, error);
      throw error;
    }
  },

  /**
   * حذف لاگ تمرین
   */
  deleteExerciseLog: async (id) => {
    try {
      await api.delete(`/exercises/logs/${id}/`);
      return true;
    } catch (error) {
      console.error(`Error deleting exercise log ${id}:`, error);
      throw error;
    }
  },

  // ==================== Programs ====================

  /**
   * دریافت برنامه‌های تمرینی
   */
  getPrograms: async () => {
    try {
      const response = await api.get("/exercises/programs/");
      return parseResponse(response.data);
    } catch (error) {
      console.error("Error fetching programs:", error);
      throw error;
    }
  },

  /**
   * دریافت یک برنامه تمرینی
   */
  getProgramById: async (id) => {
    try {
      const response = await api.get(`/exercises/programs/${id}/`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching program ${id}:`, error);
      throw error;
    }
  },

  /**
   * ایجاد برنامه تمرینی جدید
   */
  createProgram: async (programData) => {
    try {
      const response = await api.post("/exercises/programs/", programData);
      return response.data;
    } catch (error) {
      console.error("Error creating program:", error);
      throw error;
    }
  },

  /**
   * آپدیت برنامه تمرینی
   */
  updateProgram: async (id, programData) => {
    try {
      const response = await api.put(`/exercises/programs/${id}/`, programData);
      return response.data;
    } catch (error) {
      console.error(`Error updating program ${id}:`, error);
      throw error;
    }
  },

  /**
   * حذف برنامه تمرینی
   */
  deleteProgram: async (id) => {
    try {
      await api.delete(`/exercises/programs/${id}/`);
      return true;
    } catch (error) {
      console.error(`Error deleting program ${id}:`, error);
      throw error;
    }
  },

  // ==================== Dashboard ====================

  /**
   * دریافت آمار و داشبورد تمرین
   */
  getDashboard: async () => {
    try {
      const response = await api.get("/exercises/dashboard/");
      return response.data;
    } catch (error) {
      console.error("Error fetching exercise dashboard:", error);
      throw error;
    }
  },

  /**
   * دریافت آمار هفتگی
   */
  getWeeklyStats: async () => {
    try {
      const response = await api.get("/exercises/stats/weekly/");
      return response.data;
    } catch (error) {
      console.error("Error fetching weekly stats:", error);
      throw error;
    }
  },
};

export default exerciseService;
