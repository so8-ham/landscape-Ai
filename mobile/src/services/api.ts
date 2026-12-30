import axios from "axios";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || "https://landscape-ai-2.onrender.com/api";

export const TOKEN_STORAGE_KEY = "pg_auth_token";

type UnauthorizedListener = () => void;
const unauthorizedListeners = new Set<UnauthorizedListener>();

export const onUnauthorized = (listener: UnauthorizedListener): (() => void) => {
  unauthorizedListeners.add(listener);
  return () => {
    unauthorizedListeners.delete(listener);
  };
};

const emitUnauthorized = () => {
  unauthorizedListeners.forEach((listener) => listener());
};

export const getStoredToken = async (): Promise<string | null> => {
  if (Platform.OS === "web") {
    try {
      return globalThis.localStorage?.getItem(TOKEN_STORAGE_KEY) ?? null;
    } catch {
      return null;
    }
  }
  return SecureStore.getItemAsync(TOKEN_STORAGE_KEY);
};

export const setStoredToken = async (token: string): Promise<void> => {
  if (Platform.OS === "web") {
    try {
      globalThis.localStorage?.setItem(TOKEN_STORAGE_KEY, token);
    } catch {
      // ignore storage errors on web
    }
    return;
  }
  await SecureStore.setItemAsync(TOKEN_STORAGE_KEY, token);
};

export const removeStoredToken = async (): Promise<void> => {
  if (Platform.OS === "web") {
    try {
      globalThis.localStorage?.removeItem(TOKEN_STORAGE_KEY);
    } catch {
      // ignore storage errors on web
    }
    return;
  }
  await SecureStore.deleteItemAsync(TOKEN_STORAGE_KEY);
};

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 120000, // allow OCR & AI extraction requests sufficient time
});

api.interceptors.request.use(
  async (config) => {
    const token = await getStoredToken();
    if (token) {
      config.headers = config.headers ?? {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error?.response?.status;
    const requestUrl: string = error?.config?.url || "";
    const isAuthEndpoint =
      requestUrl.includes("/auth/login") ||
      requestUrl.includes("/auth/register");

    if (status === 401 && !isAuthEndpoint) {
      await removeStoredToken();
      emitUnauthorized();
    }

    return Promise.reject(error);
  }
);

export default api;
