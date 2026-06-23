import { Link } from "react-router-dom";

import useAuthStore from "../../store/auth.store"

import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";

export default function UnauthorizedPage() {
  const { user } = useAuthStore();

  const getHomeRoute = () => {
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
        <p className="mb-2 text-xs text-zinc-500">ERROR 403</p>

        <h1 className="mb-4 text-2xl font-bold">Access Denied</h1>

        <p className="mb-8 text-sm text-zinc-400">
          You do not have permission to access this page.
        </p>

        <div className="space-y-3">
          <Link to={getHomeRoute()}>
            <Button className="w-full">Go to Dashboard</Button>
          </Link>

          <Link to="/">
            <Button variant="secondary" className="w-full">
              Return Home
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
