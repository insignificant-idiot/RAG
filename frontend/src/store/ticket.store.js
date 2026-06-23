// store/ticket.store.js
import { create } from "zustand";

import {
  getTickets,
  getTicket,
  createTicket,
  addTicketReply,
  updateTicketStatus,
  getAgentQueue,
  getAgentTicket,
} from "../api/tickets.api";

const useTicketStore = create((set, get) => ({
  /* State */
  tickets: [],
  selectedTicket: null,
  queue: [],
  isLoading: false,
  isCreating: false,
  isReplying: false,
  isUpdatingStatus: false,
  error: null,
  filters: {
    status: "",
    search: "",
    priority: "",
    request_type: "",
  },
  unread: {}, // ticketId -> boolean (true if there are unseen messages)

  /* Customer Tickets */
  fetchTickets: async (params = {}) => {
    try {
      set({ isLoading: true, error: null });
      const tickets = await getTickets(params);
      set({ tickets, isLoading: false });
      return tickets;
    } catch (error) {
      set({ isLoading: false, error: error.message });
      throw error;
    }
  },

  // Silent refresh – does not set loading state
  refreshTickets: async (params = {}) => {
    try {
      const tickets = await getTickets(params);
      set({ tickets });
    } catch {
      // silent fail
    }
  },

  fetchTicket: async (ticketId) => {
    if (!ticketId) {
      set({ error: "Ticket ID is required", isLoading: false });
      throw new Error("Ticket ID is required");
    }
    try {
      set({ isLoading: true, error: null });
      const ticket = await getTicket(ticketId);
      set({ selectedTicket: ticket, isLoading: false });
      // Mark as read when fetching a specific ticket
      get().markAsRead(ticketId);
      return ticket;
    } catch (error) {
      set({ isLoading: false, error: error.message });
      throw error;
    }
  },

  createTicket: async (payload) => {
    try {
      set({ isCreating: true, error: null });
      const ticket = await createTicket(payload);
      set((state) => ({
        tickets: [ticket, ...state.tickets],
        selectedTicket: ticket,
        isCreating: false,
      }));
      return ticket;
    } catch (error) {
      set({ isCreating: false, error: error.message });
      throw error;
    }
  },

  addReply: async (ticketId, message) => {
    if (!ticketId) {
      set({ error: "Ticket ID is required" });
      throw new Error("Ticket ID is required");
    }
    try {
      set({ isReplying: true, error: null });
      const reply = await addTicketReply(ticketId, message);
      const selected = get().selectedTicket;
      if (selected && selected.id === ticketId) {
        set({
          selectedTicket: {
            ...selected,
            replies: [...(selected.replies || []), reply],
            updated_at: reply.timestamp,
          },
        });
      }
      // Update ticket in list and queue with new updated_at
      set((state) => ({
        tickets: state.tickets.map((t) =>
          t.id === ticketId ? { ...t, updated_at: reply.timestamp } : t,
        ),
        queue: state.queue.map((t) =>
          t.id === ticketId ? { ...t, updated_at: reply.timestamp } : t,
        ),
      }));
      set({ isReplying: false });
      return reply;
    } catch (error) {
      set({ isReplying: false, error: error.message });
      throw error;
    }
  },

  /* Agent Queue */
  fetchQueue: async (params = {}) => {
    try {
      set({ isLoading: true, error: null });
      const queue = await getAgentQueue(params);
      set({ queue, isLoading: false });
      return queue;
    } catch (error) {
      set({ isLoading: false, error: error.message });
      throw error;
    }
  },

  fetchAgentTicket: async (ticketId) => {
    if (!ticketId) {
      set({ error: "Ticket ID is required", isLoading: false });
      throw new Error("Ticket ID is required");
    }
    try {
      set({ isLoading: true, error: null });
      const ticket = await getAgentTicket(ticketId);
      set({ selectedTicket: ticket, isLoading: false });
      get().markAsRead(ticketId);
      return ticket;
    } catch (error) {
      set({ isLoading: false, error: error.message });
      throw error;
    }
  },

  /* Status Updates */
  changeStatus: async (ticketId, status) => {
    if (!ticketId) {
      set({ error: "Ticket ID is required" });
      throw new Error("Ticket ID is required");
    }
    try {
      set({ isUpdatingStatus: true, error: null });
      const updated = await updateTicketStatus(ticketId, status);
      set((state) => ({
        selectedTicket: updated,
        tickets: state.tickets.map((ticket) =>
          ticket.id === ticketId
            ? { ...ticket, status: updated.status }
            : ticket,
        ),
        queue: state.queue.map((ticket) =>
          ticket.id === ticketId
            ? { ...ticket, status: updated.status }
            : ticket,
        ),
        isUpdatingStatus: false,
      }));
      return updated;
    } catch (error) {
      set({ isUpdatingStatus: false, error: error.message });
      throw error;
    }
  },

  /* Unread management */
  markAsRead: (ticketId) => {
    set((state) => ({
      unread: { ...state.unread, [ticketId]: false },
    }));
  },

  setUnread: (ticketId, isUnread = true) => {
    set((state) => ({
      unread: { ...state.unread, [ticketId]: isUnread },
    }));
  },

  /* Timestamp update */
  updateTicketTimestamp: (ticketId, timestamp) => {
    set((state) => ({
      tickets: state.tickets.map((t) =>
        t.id === ticketId ? { ...t, updated_at: timestamp } : t,
      ),
      queue: state.queue.map((t) =>
        t.id === ticketId ? { ...t, updated_at: timestamp } : t,
      ),
      selectedTicket:
        state.selectedTicket?.id === ticketId
          ? { ...state.selectedTicket, updated_at: timestamp }
          : state.selectedTicket,
    }));
  },

  /* Filters */
  setFilters: (filters) => {
    set((state) => ({
      filters: { ...state.filters, ...filters },
    }));
  },

  resetFilters: () => {
    set({
      filters: {
        status: "",
        search: "",
        priority: "",
        request_type: "",
      },
    });
  },

  /* Utilities */
  setSelectedTicket: (ticket) => {
    set({ selectedTicket: ticket });
  },

  clearSelectedTicket: () => {
    set({ selectedTicket: null });
  },

  clearError: () => {
    set({ error: null });
  },
}));

export default useTicketStore;
