import { Link, NavLink } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";

import useAuthStore from "../../store/auth.store";

import Button from "../ui/Button";

export default function Navbar() {
  const { user, logout } = useAuthStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
    } catch {
      toast.error("Failed to logout");
    }
  };

  const getPortalLink = () => {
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

  const closeMobile = () => setMobileOpen(false);

  const navLinkClass = ({ isActive }) =>
    [
      "font-mono text-xs uppercase tracking-wider transition-colors",
      isActive
        ? "text-(--color-foreground) border-b border-(--color-border) pb-1"
        : "text-foreground-muted hover:text-(--color-foreground)",
    ].join(" ");

  return (
    <header className="sticky top-0 z-50 border-b border-(--color-border) bg-(--color-background) backdrop-blur-sm">
      <div className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-3 transition-opacity hover:opacity-80"
        >
          <div className="flex h-10 w-10 items-center justify-center border border-(--color-border) bg-primary text-(--color-primary-foreground)">
            <span className="font-mono text-sm font-bold">H</span>
          </div>
          <div>
            <div className="font-mono text-lg font-bold uppercase tracking-tight sm:text-xl">
              Helpdesk
            </div>
            <div className="hidden font-mono text-[10px] uppercase tracking-[0.2em] text-foreground-muted sm:block">
              Support Infrastructure
            </div>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 md:flex">
          <NavLink to="/" className={navLinkClass}>
            Home
          </NavLink>
          {user ? (
            <>
              <NavLink to={getPortalLink()} className={navLinkClass}>
                Dashboard
              </NavLink>
              <div className="hidden border-l border-(--color-border) pl-6 lg:block">
                <div className="font-mono text-[10px] uppercase tracking-wider text-foreground-muted">
                  {user.role}
                </div>
                <div className="max-w-55 truncate text-sm text-(--color-foreground)">
                  {user.email}
                </div>
              </div>
              <Button variant="secondary" onClick={handleLogout}>
                Logout
              </Button>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button variant="secondary">Login</Button>
              </Link>
              <Link to="/register">
                <Button>Register</Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          aria-label="Toggle navigation"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="flex h-11 w-11 items-center justify-center border border-(--color-border) bg-(--color-surface) md:hidden"
        >
          {mobileOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {mobileOpen && (
        <div className="border-t border-(--color-border) bg-(--color-background) md:hidden">
          <div className="space-y-3 p-4">
            <NavLink
              to="/"
              onClick={closeMobile}
              className="block border border-(--color-border) px-4 py-4 font-mono text-xs uppercase tracking-wider"
            >
              Home
            </NavLink>
            {user ? (
              <>
                <NavLink
                  to={getPortalLink()}
                  onClick={closeMobile}
                  className="block border border-(--color-border) px-4 py-4 font-mono text-xs uppercase tracking-wider"
                >
                  Dashboard
                </NavLink>
                <div className="border border-(--color-border) bg-(--color-surface) px-4 py-4">
                  <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-foreground-muted">
                    {user.role}
                  </div>
                  <div className="break-all text-sm">{user.email}</div>
                </div>
                <Button
                  variant="secondary"
                  className="w-full"
                  onClick={handleLogout}
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={closeMobile} className="block">
                  <Button variant="secondary" className="w-full">
                    Login
                  </Button>
                </Link>
                <Link to="/register" onClick={closeMobile} className="block">
                  <Button className="w-full">Register</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
