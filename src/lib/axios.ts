import axios, { AxiosError, AxiosRequestConfig } from 'axios';
import { useAuthStore } from '../store/useAuthStore';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

let isRefreshing = false;
let failedQueue: Array<(token?: string | null) => void> = [];

function processQueue(token: string | null) {
  failedQueue.forEach((cb) => cb(token));
  failedQueue = [];
}

// 🔹 Interceptor de solicitud (agrega el token automáticamente)
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers = config.headers || {};
    (config.headers as any).Authorization = `Bearer ${token}`;
  }
  return config;
});

// 🔹 Interceptor de respuesta (maneja refresh sin duplicar)
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

    // Ignora errores de login o refresh
    if (
      !error.response ||
      error.response.status !== 401 ||
      originalRequest.url?.includes('/auth/login') ||
      originalRequest.url?.includes('/auth/refresh')
    ) {
      return Promise.reject(error);
    }

    // Evita bucles infinitos
    if (originalRequest._retry) {
      return Promise.reject(error);
    }
    originalRequest._retry = true;

    // Si ya hay un refresh en proceso, espera el resultado
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push((token) => {
          if (!token) reject(error);
          else {
            originalRequest.headers = originalRequest.headers || {};
            (originalRequest.headers as any).Authorization = `Bearer ${token}`;
            resolve(api(originalRequest));
          }
        });
      });
    }

    // Inicia refresh
    isRefreshing = true;
    try {
      const { data } = await axios.post(
        `${import.meta.env.VITE_API_URL}/auth/refresh`,
        {},
        { withCredentials: true }
      );

      const newToken = (data as any)?.access_token;
      if (!newToken) throw new Error('No token returned');

      // Guarda nuevo token en el store
      const authStore = useAuthStore.getState();
      authStore.setAccessToken(newToken);

      // Reanuda las peticiones en espera
      processQueue(newToken);
      isRefreshing = false;

      // Reintenta la original
      originalRequest.headers = originalRequest.headers || {};
      (originalRequest.headers as any).Authorization = `Bearer ${newToken}`;
      return api(originalRequest);
    } catch (err) {
      processQueue(null);
      useAuthStore.getState().logout();
      isRefreshing = false;
      window.location.href = '/login';
      return Promise.reject(err);
    }
  }
);

export default api;
