import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD
    ? "https://landscape-ai-2.onrender.com/api"
    : "http://localhost:5000/api");

export const TOKEN_STORAGE_KEY = "pg_auth_token";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 120000, // allow OCR & AI extraction calls sufficient time
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const requestUrl = error?.config?.url || "";
    const isAuthEndpoint =
      requestUrl.includes("/auth/login") ||
      requestUrl.includes("/auth/register");

    if (status === 401 && !isAuthEndpoint) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      window.dispatchEvent(new Event("pg:unauthorized"));
    }

    return Promise.reject(error);
  }
);

export default api;
