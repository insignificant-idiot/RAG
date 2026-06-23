// services/rag.service.js
class RagService {
  constructor() {
    this.socket = null;
    this.messageHandler = null;
    this.openHandler = null;
    this.closeHandler = null;
    this.errorHandler = null;

    this._reconnectTimer = null;
    this._isConnecting = false;
    this._isConnected = false;
  }

  getWsBaseUrl() {
    const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:8000";
    return apiUrl.replace("http://", "ws://").replace("https://", "wss://");
  }

  /**
   * Establish the WebSocket connection.
   * Throws if already connected or connecting.
   */
  connect() {
    if (this._isConnected) {
      throw new Error("Already connected");
    }
    if (this._isConnecting) {
      throw new Error("Connection attempt already in progress");
    }

    this.disconnect(); // ensure any stale socket is closed
    this._isConnecting = true;
    this._isConnected = false;

    const wsUrl = `${this.getWsBaseUrl()}/ws/rag/`;
    this.socket = new WebSocket(wsUrl);

    this.socket.onopen = () => {
      this._isConnecting = false;
      this._isConnected = true;
      if (this.openHandler) this.openHandler();
    };

    this.socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (this.messageHandler) this.messageHandler(data);
      } catch (err) {
        console.error("RAG parse error", err);
      }
    };

    this.socket.onerror = (event) => {
      this._isConnecting = false;
      if (this.errorHandler) this.errorHandler(event);
    };

    this.socket.onclose = (event) => {
      this._isConnecting = false;
      this._isConnected = false;
      if (this.closeHandler) this.closeHandler(event);
    };

    return this.socket;
  }

  /**
   * Gracefully close the connection and cancel any pending reconnect.
   */
  disconnect() {
    if (this._reconnectTimer) {
      clearTimeout(this._reconnectTimer);
      this._reconnectTimer = null;
    }
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
    this._isConnecting = false;
    this._isConnected = false;
  }

  /**
   * Send a query over the open WebSocket.
   */
  send(query) {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN) {
      throw new Error("RAG connection not open");
    }
    this.socket.send(JSON.stringify({ query }));
  }

  // Event listener registration
  onMessage(callback) {
    this.messageHandler = callback;
  }
  onOpen(callback) {
    this.openHandler = callback;
  }
  onClose(callback) {
    this.closeHandler = callback;
  }
  onError(callback) {
    this.errorHandler = callback;
  }

  // Getters for store
  isConnected() {
    return this._isConnected && this.socket?.readyState === WebSocket.OPEN;
  }
  isConnecting() {
    return this._isConnecting;
  }
}

const ragService = new RagService();
export default ragService;
