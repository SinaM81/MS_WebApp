// src/services/apiHelpers.js

/**
 * تبدیل response های paginated به آرایه ساده
 * @param {any} data - داده دریافتی از API
 * @returns {Array} - آرایه داده‌ها
 */
export const parseResponse = (data) => {
  // اگر null یا undefined است
  if (!data) {
    return [];
  }

  // اگر paginated response است (DRF format)
  if (typeof data === "object" && "results" in data) {
    return Array.isArray(data.results) ? data.results : [];
  }

  // اگر آرایه مستقیم است
  if (Array.isArray(data)) {
    return data;
  }

  // در غیر این صورت آرایه خالی
  return [];
};

/**
 * استخراج اطلاعات کامل pagination
 * @param {any} data - داده دریافتی از API
 * @returns {Object} - شامل results, count, next, previous
 */
export const parsePaginatedResponse = (data) => {
  if (!data) {
    return {
      results: [],
      count: 0,
      next: null,
      previous: null,
    };
  }

  // اگر paginated است
  if (typeof data === "object" && "results" in data) {
    return {
      results: Array.isArray(data.results) ? data.results : [],
      count: data.count || 0,
      next: data.next || null,
      previous: data.previous || null,
    };
  }

  // اگر آرایه ساده است
  if (Array.isArray(data)) {
    return {
      results: data,
      count: data.length,
      next: null,
      previous: null,
    };
  }

  return {
    results: [],
    count: 0,
    next: null,
    previous: null,
  };
};

/**
 * ساخت URL با query parameters
 * @param {string} baseUrl - آدرس پایه
 * @param {Object} params - پارامترها
 * @returns {string}
 */
export const buildUrl = (baseUrl, params = {}) => {
  const filteredParams = Object.entries(params)
    .filter(
      ([_, value]) => value !== null && value !== undefined && value !== ""
    )
    .map(
      ([key, value]) =>
        `${encodeURIComponent(key)}=${encodeURIComponent(value)}`
    )
    .join("&");

  return filteredParams ? `${baseUrl}?${filteredParams}` : baseUrl;
};
