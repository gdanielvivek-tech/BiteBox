import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('bitebox_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      const hasToken = Boolean(localStorage.getItem('bitebox_token'));
      const isAuthRoute = error.config?.url?.includes('/auth/login') || error.config?.url?.includes('/auth/register');
      if (hasToken && !isAuthRoute) {
        localStorage.removeItem('bitebox_token');
        window.dispatchEvent(new CustomEvent('bitebox:unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);

export default api;
