import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to add JWT authorization token dynamically
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const authService = {
  register: async (userData) => {
    const response = await API.post('/auth/register', userData);
    return response.data;
  },
  login: async (credentials) => {
    const response = await API.post('/auth/login', credentials);
    return response.data;
  },
  getMe: async () => {
    const response = await API.get('/auth/me');
    return response.data;
  },
};

export const taskService = {
  getAll: async (params = {}) => {
    const response = await API.get('/tasks', { params });
    return response.data;
  },
  getOne: async (id) => {
    const response = await API.get(`/tasks/${id}`);
    return response.data;
  },
  create: async (taskData) => {
    const response = await API.post('/tasks', taskData);
    return response.data;
  },
  update: async (id, taskData) => {
    const response = await API.put(`/tasks/${id}`, taskData);
    return response.data;
  },
  delete: async (id) => {
    const response = await API.delete(`/tasks/${id}`);
    return response.data;
  },
};

export default API;
