import axios from 'axios';

const API_URL = '/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateUser: (data) => api.put('/auth/update', data),
  changePassword: (data) => api.put('/auth/change-password', data)
};

// Profile API
export const profileAPI = {
  getHealthProfile: () => api.get('/profile/health'),
  upsertHealthProfile: (data) => api.post('/profile/health', data),
  getLifestyleHabits: () => api.get('/profile/lifestyle'),
  upsertLifestyleHabits: (data) => api.post('/profile/lifestyle', data),
  getFoodHabits: () => api.get('/profile/food'),
  upsertFoodHabits: (data) => api.post('/profile/food', data),
  getMedicalHistory: () => api.get('/profile/medical'),
  upsertMedicalHistory: (data) => api.post('/profile/medical', data),
  getFamilyHistory: () => api.get('/profile/family'),
  upsertFamilyHistory: (data) => api.post('/profile/family', data),
  getCompleteProfile: () => api.get('/profile/complete')
};

// Daily Logs API
export const logsAPI = {
  createLog: (data) => api.post('/logs', data),
  getTodayLog: () => api.get('/logs/today'),
  getLogs: (startDate, endDate) => api.get('/logs', { params: { startDate, endDate } }),
  getLogByDate: (date) => api.get(`/logs/${date}`),
  updateLog: (id, data) => api.put(`/logs/${id}`, data),
  getStreaks: () => api.get('/logs/streaks'),
  getHealthScores: (days = 7) => api.get('/logs/health-scores', { params: { days } })
};

// Predictions API
export const predictionsAPI = {
  getDiseasePrediction: (diseaseType) => api.post('/predictions/disease', { diseaseType }),
  analyzeSymptoms: (symptoms) => api.post('/predictions/symptoms', { symptoms }),
  getPredictions: (type, limit) => api.get('/predictions', { params: { type, limit } }),
  getPredictionSummary: () => api.get('/predictions/summary')
};

// Diet API
export const dietAPI = {
  generatePlan: () => api.post('/diet/generate'),
  getCurrentPlan: () => api.get('/diet/today'),
  getDietPlanHistory: (limit) => api.get('/diet/history', { params: { limit } })
};

// Analytics API
export const analyticsAPI = {
  getDashboard: () => api.get('/analytics/dashboard'),
  getTrends: (days, metric) => api.get('/analytics/trends', { params: { days, metric } }),
  getWeeklyReport: () => api.get('/analytics/weekly-report')
};

export default api;
