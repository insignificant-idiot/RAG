import api from "./axios";

/* Customer Tickets */

/**
 * List current user's tickets
 * GET /api/tickets/
 */
export const getTickets = async (params = {}) => {
  const response = await api.get("/api/tickets/", {
    params,
  });

  return response.data;
};

/**
 * Get current user's ticket details
 * GET /api/tickets/{id}/
 */
export const getTicket = async (ticketId) => {
  const response = await api.get(`/api/tickets/${ticketId}/`);

  return response.data;
};

/**
 * Create ticket
 * POST /api/tickets/
 */
export const createTicket = async (payload) => {
  const response = await api.post("/api/tickets/", {
    subject: payload.subject,
    description: payload.description,
  });

  return response.data;
};

/**
 * Add customer reply
 * POST /api/tickets/{id}/reply/
 */
export const addTicketReply = async (ticketId, message) => {
  const response = await api.post(`/api/tickets/${ticketId}/reply/`, {
    message,
  });

  return response.data;
};

/**
 * Update ticket status
 *
 * WARNING:
 * Backend currently allows any authenticated user.
 * Restrict UI usage to AGENT / ADMIN only.
 *
 * PATCH /api/tickets/{id}/status/
 */
export const updateTicketStatus = async (ticketId, status) => {
  const response = await api.patch(`/api/tickets/${ticketId}/status/`, {
    status,
  });

  return response.data;
};

/* Agent Dashboard */

/**
 * Dashboard statistics
 * GET /api/agent/dashboard/
 */
export const getAgentDashboard = async () => {
  const response = await api.get("/api/agent/dashboard/");

  return response.data;
};

/* Agent Queue */

/**
 * List all tickets
 * GET /api/agent/queue/
 */
export const getAgentQueue = async (params = {}) => {
  const response = await api.get("/api/agent/queue/", {
    params,
  });

  return response.data;
};

/* Agent Ticket Details */

/**
 * Agent ticket details
 * GET /api/agent/tickets/{id}/
 */
export const getAgentTicket = async (ticketId) => {
  const response = await api.get(`/api/agent/tickets/${ticketId}/`);

  return response.data;
};
