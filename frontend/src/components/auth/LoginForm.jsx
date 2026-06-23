import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import Input from "../ui/Input";
import Button from "../ui/Button";
import Card from "../ui/Card";

import useAuth from "../../hooks/useAuth";

export default function LoginForm() {
  const navigate = useNavigate();
  const location = useLocation();

  const { login, isLoading } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const validate = () => {
    const nextErrors = {};

    if (!form.email.trim()) {
      nextErrors.email = "Email is required";
    }

    if (!form.password.trim()) {
      nextErrors.password = "Password is required";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const getRedirectPath = (user) => {
    const intendedPath = location.state?.from?.pathname;

    if (intendedPath) {
      return intendedPath;
    }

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

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validate()) {
      return;
    }

    const result = await login({
      email: form.email,
      password: form.password,
    });

    if (!result.success) {
      toast.error(result.error || "Login failed");
      return;
    }

    // auth.store already fetches /api/me/
    // so we need the latest user from the store
    const authStore = (await import("../../store/auth.store")).default;

    const user = authStore.getState().user;

    toast.success("Logged in successfully");

    navigate(getRedirectPath(user), {
      replace: true,
    });
  };

  return (
    <Card className="w-full max-w-md">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-white">Sign In</h1>

          <p className="text-sm text-zinc-400">Access your helpdesk account.</p>
        </div>

        <Input
          label="Email"
          name="email"
          type="email"
          placeholder="user@example.com"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
          autoComplete="email"
        />

        <Input
          label="Password"
          name="password"
          type="password"
          placeholder="Enter your password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
          autoComplete="current-password"
        />

        <Button type="submit" fullWidth loading={isLoading}>
          Sign In
        </Button>

        <div className="border-t border-zinc-800 pt-4">
          <p className="text-sm text-zinc-400">
            Don't have an account?{" "}
            <Link to="/register" className="text-white hover:underline">
              Register
            </Link>
          </p>
        </div>
      </form>
    </Card>
  );
}
