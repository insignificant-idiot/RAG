import { create } from "zustand";
import { loginRequest, logoutRequest, getCurrentUser } from "../api/auth.api";

const useAuthStore = create((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  isInitialized: false,
  error: null,

  initialize: async () => {
    if (get().isInitialized) return;
    set({ isLoading: true, error: null });

    try {
      const user = await getCurrentUser();
      set({
        user,
        isAuthenticated: true,
        isInitialized: true,
        isLoading: false,
      });
    } catch {
      set({
        user: null,
        isAuthenticated: false,
        isInitialized: true,
        isLoading: false,
      });
    }
  },

  login: async (credentials) => {
    set({ isLoading: true, error: null });
    try {
      await loginRequest(credentials);
      const user = await getCurrentUser();
      set({ user, isAuthenticated: true, isLoading: false, error: null });
      return { success: true };
    } catch (error) {
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: error.response?.data?.detail || error.message,
      });
      return {
        success: false,
        error: error.response?.data?.detail || error.message,
      };
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      await logoutRequest();
    } catch {
      // ignore
    }
    set({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });
  },

  setUser: (user) => {
    set({ user, isAuthenticated: !!user });
  },

  clearError: () => {
    set({ error: null });
  },

  isUser: () => get().user?.role === "USER",
  isAgent: () => get().user?.role === "AGENT",
  isAdmin: () => get().user?.role === "ADMIN",
  canAccessAgentPortal: () => {
    const role = get().user?.role;
    return role === "AGENT" || role === "ADMIN";
  },
  canAccessAdminPortal: () => get().user?.role === "ADMIN",
}));

export default useAuthStore;
