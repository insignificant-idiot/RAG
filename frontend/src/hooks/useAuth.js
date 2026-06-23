import useAuthStore from "../store/auth.store";

export default function useAuth() {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isLoading = useAuthStore((state) => state.isLoading);
  const isInitialized = useAuthStore((state) => state.isInitialized);
  const error = useAuthStore((state) => state.error);

  const initialize = useAuthStore((state) => state.initialize);
  const login = useAuthStore((state) => state.login);
  const logout = useAuthStore((state) => state.logout);
  const setUser = useAuthStore((state) => state.setUser);
  const clearError = useAuthStore((state) => state.clearError);

  const isUser = useAuthStore((state) => state.isUser);
  const isAgent = useAuthStore((state) => state.isAgent);
  const isAdmin = useAuthStore((state) => state.isAdmin);

  const canAccessAgentPortal = useAuthStore(
    (state) => state.canAccessAgentPortal,
  );

  const canAccessAdminPortal = useAuthStore(
    (state) => state.canAccessAdminPortal,
  );

  return {
    user,
    isAuthenticated,
    isLoading,
    isInitialized,
    error,

    initialize,
    login,
    logout,
    setUser,
    clearError,

    isUser,
    isAgent,
    isAdmin,

    canAccessAgentPortal,
    canAccessAdminPortal,
  };
}
