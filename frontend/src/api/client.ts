
import axios from 'axios';

const API_URL =
  import.meta.env.VITE_API_URL ||
  'http://127.0.0.1:4000/api';

export const api = axios.create({
  baseURL: API_URL,

  timeout: 10000,

  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

api.interceptors.response.use(
  (response) => response,

  (error) => {
    if (axios.isAxiosError(error)) {
      console.error('[Sentinel API]', {
        status: error.response?.status,
        message: error.message,
        endpoint: error.config?.url,
      });
    }

    return Promise.reject(error);
  },
);

export default api;
