import { create } from "zustand";
import chatService from "../services/chat.service";
import { getWsToken } from "../services/wsToken.service";

const normalizeReply = (reply) => ({
  message: reply.message,
  timestamp: reply.timestamp,
  sender_role: reply.sender_role || null,
  sender_id: reply.sender_id || null,
  isHistorical: true,
});

const normalizeSocketMessage = (message) => ({
  message: message.message,
  timestamp: message.timestamp,
  sender_id: message.sender_id,
  sender_role: message.sender_role || null,
  isHistorical: false,
});

const useChatStore = create((set, get) => ({
  ticketId: null,
  messages: [],
  isConnected: false,
  isConnecting: false,
  error: null,
  authError: false, // new

  loadHistory: (replies = []) => {
    set({ messages: replies.map(normalizeReply) });
  },

  clearMessages: () => {
    set({ messages: [] });
  },

  connect: async (ticketId) => {
    if (get().authError) {
      set({ error: "Authentication failed. Please sign in again." });
      return;
    }
    if (
      get().isConnecting ||
      (get().ticketId === ticketId && get().isConnected)
    )
      return;

    get().disconnect();

    set({
      ticketId,
      isConnecting: true,
      isConnected: false,
      error: null,
    });

    let token;
    try {
      token = await getWsToken();
    } catch (err) {
      const is401 = err.response?.status === 401;
      if (is401) {
        set({
          authError: true,
          isConnecting: false,
          error: "Authentication failed. Please sign in again.",
        });
        // Global logout already handled by interceptor, but we stop retries
      } else {
        set({
          isConnecting: false,
          error:
            err.response?.data?.detail || "Failed to authenticate for chat",
        });
      }
      return;
    }

    chatService.onOpen(() => {});
    chatService.onMessage(() => {});
    chatService.onError(() => {});
    chatService.onClose(() => {});

    chatService.onOpen(() => {
      set({ isConnected: true, isConnecting: false });
    });

    chatService.onMessage((message) => {
      set((state) => ({
        messages: [...state.messages, normalizeSocketMessage(message)],
      }));
    });

    chatService.onError(() => {
      set({ error: "WebSocket connection error" });
    });

    chatService.onClose((event) => {
      let error = null;
      if (event.code === 4001) {
        error = "Authentication failed. Please sign in again.";
        set({ authError: true });
      } else if (event.code === 4003) {
        error = "You do not have access to this ticket.";
      }
      set({ isConnected: false, isConnecting: false, error });
    });

    chatService.connect(ticketId, token);
  },

  disconnect: () => {
    chatService.disconnect();
    set({
      isConnected: false,
      isConnecting: false,
      ticketId: null,
      authError: false,
    });
  },

  sendMessage: async (message) => {
    const trimmed = message?.trim();
    if (!trimmed) return false;
    try {
      chatService.send(trimmed);
      return true;
    } catch (error) {
      set({ error: error.message || "Failed to send message" });
      return false;
    }
  },

  clearError: () => {
    set({ error: null });
  },

  resetAuthError: () => set({ authError: false }),
}));

export default useChatStore;
