import axios from 'axios';

const API_URL = 'http://127.0.0.1:8000/api';

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  login: (username, password) => {
    const params = new URLSearchParams();
    params.append('username', username);
    params.append('password', password);
    params.append('grant_type', 'password');
    return api.post('/auth/login', params, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });
  },
  register: (username, password) => api.post('/auth/register', { username, password })
};

export const docsAPI = {
  upload: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('description', 'Uploaded via Frontend');
    return api.post('/docs/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }
};

export const chatAPI = {
  ask: (question) => api.post('/chat/ask', { question })
};

export default api;
