// store/rag.store.js
import { create } from "zustand";
import ragService from "../services/rag.service";

// Module‑level flag to ensure listeners are attached once
let _listenersAttached = false;

const useRagStore = create((set, get) => ({
  messages: [],
  isConnected: false,
  isConnecting: false,
  error: null,
  reconnectAttempts: 0,
  maxReconnectAttempts: 3,

  connect: async () => {
    const state = get();

    // Prevent concurrent attempts
    if (state.isConnecting || state.isConnected) return;

    // Attach WebSocket event listeners once
    if (!_listenersAttached) {
      ragService.onOpen(() => {
        set({
          isConnected: true,
          isConnecting: false,
          error: null,
          reconnectAttempts: 0,
        });
      });

      ragService.onMessage((data) => {
        if (data.answer) {
          const newMsg = {
            role: "assistant",
            content: data.answer,
            timestamp: new Date().toISOString(),
          };
          set((state) => ({ messages: [...state.messages, newMsg] }));
        } else if (data.error) {
          set({ error: data.error });
        }
      });

      ragService.onError(() => {
        set({ error: "WebSocket error" });
      });

      ragService.onClose((event) => {
        let errorMsg = null;
        // Handle known close codes (customize as needed)
        if (event.code === 4001) {
          errorMsg = "Authentication failed. Please sign in again.";
        } else if (event.code === 4003) {
          errorMsg = "You do not have access to this session.";
        }
        set({
          isConnected: false,
          isConnecting: false,
          error: errorMsg || "Disconnected",
        });
      });

      _listenersAttached = true;
    }

    // Reset error and set connecting state
    set({ isConnecting: true, error: null });

    try {
      ragService.connect(); // may throw if already connected/connecting
    } catch (err) {
      const attempts = get().reconnectAttempts + 1;
      set({
        isConnecting: false,
        error: err.message || "Connection failed",
        reconnectAttempts: attempts,
      });
      // If attempts < max, we could auto‑retry, but we leave it to the user via retry()
    }
  },

  disconnect: () => {
    ragService.disconnect();
    set({
      isConnected: false,
      isConnecting: false,
      error: null,
      reconnectAttempts: 0,
    });
  },

  // Manual retry – resets attempts and re‑calls connect
  retry: () => {
    set({ reconnectAttempts: 0, error: null });
    get().connect();
  },

  sendQuery: (query) => {
    if (!get().isConnected) throw new Error("Not connected");
    const userMsg = {
      role: "user",
      content: query,
      timestamp: new Date().toISOString(),
    };
    set((state) => ({ messages: [...state.messages, userMsg] }));
    ragService.send(query);
  },

  clearMessages: () => {
    set({ messages: [] });
  },

  clearError: () => {
    set({ error: null });
  },
}));

export default useRagStore;
