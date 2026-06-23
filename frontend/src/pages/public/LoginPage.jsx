import { Navigate, useLocation } from "react-router-dom";
import LoginForm from "../../components/auth/LoginForm";
import useAuth from "../../hooks/useAuth";
import Spinner from "../../components/ui/Spinner";
import PageHeader from "../../components/common/PageHeader";

export default function LoginPage() {
  const { isAuthenticated, isInitialized, isLoading, user } = useAuth();
  const location = useLocation();

  const getRedirectPath = () => {
    const params = new URLSearchParams(location.search);
    const next = params.get("next");
    if (next) return next;

    // Fallback to role-based default
    switch (user?.role) {
      case "ADMIN":
        return "/admin/users";
      case "AGENT":
        return "/agent";
      case "USER":
      default:
        return "/tickets";
    }
  };

  if (!isInitialized) {
    return (
      <div className="min-h-screen bg-black text-white">
        <Spinner centered size="lg" label="Loading..." />
      </div>
    );
  }

  if (isAuthenticated && !isLoading) {
    return <Navigate to={getRedirectPath()} replace />;
  }

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <PageHeader
          title="Helpdesk System"
          description="Sign in to access your tickets, support conversations, and administration tools."
        />
        <LoginForm />
      </div>
    </div>
  );
}
