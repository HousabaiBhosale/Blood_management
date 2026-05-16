import axios from 'axios';

// Base axios instance — all calls go through /api proxy
const API = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request automatically
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Global 401 handler — auto logout on expired token
// Skip auth endpoints (login/register/me) to avoid fighting with React Router navigation
API.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || '';
    const isAuthEndpoint = url.includes('/auth/');
    if (error.response?.status === 401 && !isAuthEndpoint) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Use a small delay so any in-flight React Router navigate() can complete first
      setTimeout(() => { window.location.href = '/login'; }, 100);
    }
    return Promise.reject(error);
  }
);

// ── Auth ──────────────────────────────────────────────────
export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  getMe: () => API.get('/auth/me'),
  updatePassword: (data) => API.put('/auth/password', data),
  updateProfile: (data) => API.put('/auth/profile', data),
  updateHospitalProfile: (data) => API.put('/auth/profile', data),
};

// ── Donors ────────────────────────────────────────────────
export const donorAPI = {
  getAll: (params) => API.get('/donors', { params }),
  getById: (id) => API.get(`/donors/${id}`),
  getMyProfile: () => API.get('/donors/me'),
  update: (id, data) => API.put(`/donors/${id}`, data),
  recordDonation: (id, data) => API.post(`/donors/${id}/donate`, data),
  delete: (id) => API.delete(`/donors/${id}`),
};

// ── Inventory ─────────────────────────────────────────────
export const inventoryAPI = {
  getAll: () => API.get('/inventory'),
  upsert: (data) => API.post('/inventory', data),
  setThreshold: (bloodGroup, data) => API.put(`/inventory/${bloodGroup}/threshold`, data),
  getAlerts: () => API.get('/inventory/alerts'),
};

// ── Blood Requests ────────────────────────────────────────
export const requestAPI = {
  create: (data) => API.post('/requests', data),
  getAll: (params) => API.get('/requests', { params }),
  getById: (id) => API.get(`/requests/${id}`),
  approve: (id, data) => API.put(`/requests/${id}/approve`, data),
  reject: (id, data) => API.put(`/requests/${id}/reject`, data),
  delete: (id) => API.delete(`/requests/${id}`),
};

// ── Dashboard ─────────────────────────────────────────────
export const dashboardAPI = {
  getStats: () => API.get('/dashboard/stats'),
  getHospitals: (params) => API.get('/dashboard/hospitals', { params }),
  deleteHospital: (id) => API.delete(`/dashboard/hospitals/${id}`),
  toggleUser: (id) => API.put(`/dashboard/users/${id}/toggle`),
};

export default API;
