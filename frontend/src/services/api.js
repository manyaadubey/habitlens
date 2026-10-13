import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('habitlens_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor for 401 handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // If expired or unauthorized, and not on auth endpoints, clear token
      if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/register')) {
        localStorage.removeItem('habitlens_token');
        localStorage.removeItem('habitlens_user');
      }
    }
    return Promise.reject(error);
  }
);

export const authService = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getMe: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
  changePassword: (data) => api.post('/auth/change-password', data),
};

export const habitService = {
  getHabits: (params) => api.get('/habits', { params }),
  getHabit: (id) => api.get(`/habits/${id}`),
  createHabit: (data) => api.post('/habits', data),
  updateHabit: (id, data) => api.put(`/habits/${id}`, data),
  deleteHabit: (id) => api.delete(`/habits/${id}`),
  toggleHabit: (id) => api.patch(`/habits/${id}/toggle`),
};

export const trackingService = {
  getToday: () => api.get('/today'),
  getHabitLogs: (habitId) => api.get(`/habits/${habitId}/logs`),
  logHabit: (habitId, data) => api.post(`/habits/${habitId}/logs`, data),
  updateLog: (logId, data) => api.put(`/logs/${logId}`, data),
  deleteLog: (logId) => api.delete(`/logs/${logId}`),
};

export const failureService = {
  getFailures: (params) => api.get('/failures', { params }),
  getFailure: (id) => api.get(`/failures/${id}`),
  createFailure: (data) => api.post('/failures', data),
};

export const dashboardService = {
  getSummary: () => api.get('/dashboard'),
};

export const analyticsService = {
  getOverview: (timeframe) => api.get('/analytics/overview', { params: { timeframe } }),
  getTrends: (days) => api.get('/analytics/trends', { params: { days } }),
  getFailureReasons: () => api.get('/analytics/failure-reasons'),
  getTimePatterns: () => api.get('/analytics/time-patterns'),
  getCorrelations: () => api.get('/analytics/correlations'),
};

export const insightService = {
  getInsights: () => api.get('/insights'),
};

export const recommendationService = {
  getRecommendations: (status) => api.get('/recommendations', { params: { status } }),
  updateStatus: (id, status) => api.put(`/recommendations/${id}`, { status }),
};

export const riskService = {
  assessRisk: (habitId, contextData) => api.post(`/risk/assess/${habitId}`, contextData || {}),
  getMLStatus: () => api.get('/risk/ml-model'),
};

export const settingsService = {
  getSettings: () => api.get('/settings'),
  updateSettings: (data) => api.put('/settings', data),
  deleteAccount: () => api.delete('/settings/account'),
};

export const demoService = {
  seedData: () => api.post('/demo/seed'),
  clearData: () => api.post('/demo/clear'),
};

export default api;
