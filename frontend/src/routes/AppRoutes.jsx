import { Navigate, Route, Routes } from "react-router-dom";

import ProtectedRoute from "./ProtectedRoute";
import RoleGate from "./RoleGate";

/* Public Pages */
import HomePage from "../pages/public/HomePage";
import LoginPage from "../pages/public/LoginPage";
import RegisterPage from "../pages/public/RegisterPage";
import UnauthorizedPage from "../pages/public/UnauthorizedPage";
import NotFoundPage from "../pages/public/NotFoundPage";

/* Customer Pages */
import CustomerLayout from '../layouts/CustomerLayout';
import TicketPage from "../pages/customer/TicketPage";

/* Agent Pages */
import AgentLayout from "../layouts/AgentLayout";
import AgentDashboardPage from "../pages/agent/AgentDashboardPage";
import AgentQueuePage from "../pages/agent/AgentQueuePage";
import AgentChatPage from "../pages/agent/AgentChatPage";

/* Admin Pages */
import AdminLayout from "../layouts/AdminLayout";
import AdminUsersPage from "../pages/admin/UserManagementPage";
import AdminAgentsPage from "../pages/admin/AgentManagementPage";
import AdminFaqPage from "../pages/admin/FaqManagementPage";
import AdminKbPage from "../pages/admin/KnowledgeBasePage";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      {/* Customer */}
      <Route
        element={
          <ProtectedRoute>
            <RoleGate roles={["USER"]}>
              <CustomerLayout />
            </RoleGate>
          </ProtectedRoute>
        }
      >
        <Route path="/tickets" element={<TicketPage />} />
      </Route>

      {/* Agent */}
      <Route
        path="/agent"
        element={
          <ProtectedRoute>
            <RoleGate roles={["AGENT"]}>
              <AgentLayout />
            </RoleGate>
          </ProtectedRoute>
        }
      >
        <Route index element={<AgentDashboardPage />} />
        <Route path="queue" element={<AgentQueuePage />} />
        <Route path="chat/:ticketId" element={<AgentChatPage />} />
      </Route>

      {/* Admin */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <RoleGate roles={["ADMIN"]}>
              <AdminLayout />
            </RoleGate>
          </ProtectedRoute>
        }
      >
        <Route path="users" element={<AdminUsersPage />} />
        <Route path="agents" element={<AdminAgentsPage />} />
        <Route path="faqs" element={<AdminFaqPage />} />
        <Route path="kb" element={<AdminKbPage />} />
      </Route>

      {/* Legacy redirects */}
      <Route path="/dashboard" element={<Navigate to="/agent" replace />} />

      {/* 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
