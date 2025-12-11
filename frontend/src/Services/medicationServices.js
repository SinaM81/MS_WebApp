// src/services/medicationService.js
import api from "./api";
import { parseResponse, parsePaginatedResponse, buildUrl } from "./apiHelper";

const medicationService = {
  /**
   * دریافت لیست تمام داروها
   */
  getAll: async () => {
    try {
      const response = await api.get("/medications/");
      return parseResponse(response.data);
    } catch (error) {
      console.error("Error fetching medications:", error);
      throw error;
    }
  },

  /**
   * دریافت لیست داروها با اطلاعات pagination
   */
  getAllPaginated: async (page = 1, pageSize = 10) => {
    try {
      const url = buildUrl("/medications/", { page, page_size: pageSize });
      const response = await api.get(url);
      return parsePaginatedResponse(response.data);
    } catch (error) {
      console.error("Error fetching paginated medications:", error);
      throw error;
    }
  },

  /**
   * دریافت یک دارو با ID
   */
  getById: async (id) => {
    try {
      const response = await api.get(`/medications/${id}/`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching medication ${id}:`, error);
      throw error;
    }
  },

  /**
   * ایجاد دارو جدید
   */
  create: async (medicationData) => {
    try {
      const response = await api.post("/medications/", medicationData);
      return response.data;
    } catch (error) {
      console.error("Error creating medication:", error);
      throw error;
    }
  },

  /**
   * آپدیت دارو
   */
  update: async (id, medicationData) => {
    try {
      const response = await api.put(`/medications/${id}/`, medicationData);
      return response.data;
    } catch (error) {
      console.error(`Error updating medication ${id}:`, error);
      throw error;
    }
  },

  /**
   * آپدیت جزئی دارو
   */
  partialUpdate: async (id, medicationData) => {
    try {
      const response = await api.patch(`/medications/${id}/`, medicationData);
      return response.data;
    } catch (error) {
      console.error(`Error patching medication ${id}:`, error);
      throw error;
    }
  },

  /**
   * حذف دارو
   */
  delete: async (id) => {
    try {
      await api.delete(`/medications/${id}/`);
      return true;
    } catch (error) {
      console.error(`Error deleting medication ${id}:`, error);
      throw error;
    }
  },

  /**
   * دریافت داشبورد داروها
   */
  getDashboard: async () => {
    try {
      const response = await api.get("/medications/dashboard/");
      return response.data;
    } catch (error) {
      console.error("Error fetching medication dashboard:", error);
      throw error;
    }
  },

  /**
   * ثبت مصرف دارو
   */
  logIntake: async (medicationId, logData) => {
    try {
      const response = await api.post(
        `/medications/${medicationId}/log_intake/`,
        logData
      );
      return response.data;
    } catch (error) {
      console.error("Error logging medication intake:", error);
      throw error;
    }
  },

  /**
   * دریافت تاریخچه مصرف
   */
  getHistory: async (medicationId) => {
    try {
      const response = await api.get(`/medications/${medicationId}/history/`);
      return parseResponse(response.data);
    } catch (error) {
      console.error("Error fetching medication history:", error);
      throw error;
    }
  },
};

export default medicationService;
