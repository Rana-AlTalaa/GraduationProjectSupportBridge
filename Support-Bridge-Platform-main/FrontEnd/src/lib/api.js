import axios from 'axios';
import { AUTH_STORAGE_KEYS, clearSession, getHomeForRole } from './auth';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: {
    Accept: 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(AUTH_STORAGE_KEYS.token);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;

    if (status === 401 || status === 403) {
      const rawUser = localStorage.getItem(AUTH_STORAGE_KEYS.user);
      let loginPath = '/login';

      try {
        const role = rawUser ? JSON.parse(rawUser).role : null;
        const homePath = getHomeForRole(role);

        if (homePath.startsWith('/admin')) loginPath = '/admin/login';
        if (homePath.startsWith('/associations')) loginPath = '/associations/login';
      } catch {
        loginPath = '/login';
      }

      clearSession();

      if (!window.location.pathname.includes('/login')) {
        window.location.assign(loginPath);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
