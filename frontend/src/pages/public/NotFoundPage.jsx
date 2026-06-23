import { Link } from "react-router-dom";

import useAuthStore from "../../store/auth.store";

import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";

export default function NotFoundPage() {
  const { user } = useAuthStore();

  const getDashboardRoute = () => {
    switch (user?.role) {
      case "ADMIN":
        return "/admin/users";

      case "AGENT":
        return "/agent";

      case "USER":
        return "/tickets";

      default:
        return "/";
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-black px-4 text-white">
      <Card className="w-full max-w-md p-8 text-center">
        <p className="mb-2 text-xs text-zinc-500">ERROR 404</p>

        <h1 className="mb-4 text-3xl font-bold">Page Not Found</h1>

        <p className="mb-8 text-sm text-zinc-400">
          The page you are looking for does not exist or has been moved.
        </p>

        <div className="space-y-3">
          <Link to={getDashboardRoute()}>
            <Button className="w-full">
              {user ? "Go to Dashboard" : "Go Home"}
            </Button>
          </Link>

          {user && (
            <Link to="/">
              <Button variant="secondary" className="w-full">
                Return Home
              </Button>
            </Link>
          )}
        </div>
      </Card>
    </div>
  );
}
