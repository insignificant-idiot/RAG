import axios from "axios";
import toast from "react-hot-toast";
import useAuthStore from "../store/auth.store";

const api = axios.create({
  baseURL: "http://localhost:8000",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

const AUTH_ENDPOINTS = [
  "/api/login/",
  "/api/register/",
  "/api/token/refresh/",
  "/api/ws-token/",
];

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((promise) => {
    if (error) promise.reject(error);
    else promise.resolve(token);
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const url = originalRequest?.url || "";

    if (status === 429) {
      const detail =
        error.response?.data?.detail || "Too many requests. Please slow down.";
      toast.error(detail);
      return Promise.reject(error);
    }

    if (
      originalRequest._retry ||
      AUTH_ENDPOINTS.some((path) => url.includes(path))
    ) {
      // If it's a 401 on auth endpoints, logout and redirect
      if (status === 401) {
        const { logout, isAuthenticated } = useAuthStore.getState();
        if (isAuthenticated) {
          logout();
          window.location.href = "/login";
        }
      }
      return Promise.reject(error);
    }

    if (status !== 401) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    if (!isRefreshing) {
      isRefreshing = true;
      try {
        await api.post("/api/token/refresh/");
        processQueue(null);
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed – logout and redirect
        const { logout, isAuthenticated } = useAuthStore.getState();
        if (isAuthenticated) {
          logout();
          window.location.href = "/login";
        }
        processQueue(refreshError);
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return new Promise((resolve, reject) => {
      failedQueue.push({ resolve, reject });
    })
      .then(() => api(originalRequest))
      .catch((err) => Promise.reject(err));
  },
);

export default api;
