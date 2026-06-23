import { Outlet, NavLink } from "react-router-dom";
import { Home, Ticket } from "lucide-react";

const links = [
  {
    label: "Home",
    to: "/",
    icon: Home,
  },
  {
    label: "My Tickets",
    to: "/tickets",
    icon: Ticket,
  },
];

export default function CustomerLayout() {
  return (
    <div className="min-h-screen bg-(--color-background) text-(--color-foreground)">
      <div className="flex min-h-screen">
        {/* Sidebar - full height */}
        <aside className="hidden w-72 border-r border-(--color-border) lg:flex lg:flex-col lg:min-h-screen">
          <div className="border-b border-(--color-border) p-6">
            <h1 className="text-xl font-bold">Customer Portal</h1>
            <p className="mt-2 text-sm text-foreground-muted">
              Helpdesk System
            </p>
          </div>

          <nav className="flex-1 p-4">
            <div className="space-y-2">
              {links.map((link) => {
                const Icon = link.icon;
                return (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.to === "/"}
                    className={({ isActive }) =>
                      `
                        flex items-center gap-3 border px-4 py-3 text-sm transition-all
                        ${
                          isActive
                            ? "border-(--color-foreground) text-(--color-foreground)"
                            : "border-(--color-border) text-foreground-muted hover:border-(--color-foreground) hover:text-(--color-foreground)"
                        }
                      `
                    }
                  >
                    <Icon size={16} />
                    {link.label}
                  </NavLink>
                );
              })}
            </div>
          </nav>

          {/* User info and logout removed – kept in navbar */}
        </aside>

        {/* Main */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Mobile Header – simplified, logout in navbar */}
          <header className="border-b border-(--color-border) p-4 lg:hidden">
            <div className="flex items-center justify-between">
              <h1 className="font-semibold">Customer Portal</h1>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === "/"}
                  className={({ isActive }) =>
                    `
                      border px-3 py-2 text-xs
                      ${
                        isActive
                          ? "border-(--color-foreground) text-(--color-foreground)"
                          : "border-(--color-border) text-foreground-muted"
                      }
                    `
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </div>
          </header>

          {/* Page Content */}
          <main className="flex-1 overflow-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
