import { Navigate } from "react-router-dom";

import RegisterForm from "../../components/auth/RegisterForm";
import useAuth from "../../hooks/useAuth";
import Spinner from "../../components/ui/Spinner";

import PageHeader from "../../components/common/PageHeader";

export default function RegisterPage() {
  const { isAuthenticated, isInitialized, isLoading, user } = useAuth();

  const getRedirectPath = () => {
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
          description="Create an account to submit tickets, chat with support agents, and
            track your requests."
        />

        <RegisterForm />
      </div>
    </div>
  );
}
