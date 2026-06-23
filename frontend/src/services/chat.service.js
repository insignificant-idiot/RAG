class ChatService {
  constructor() {
    this.socket = null;
    this.ticketId = null;
    this.token = null;

    this.messageHandler = null;
    this.openHandler = null;
    this.closeHandler = null;
    this.errorHandler = null;

    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.baseDelay = 1500;
    this.maxDelay = 30000;
    this.manuallyClosed = false;
  }

  getWsBaseUrl() {
    const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:8000";
    return apiUrl.replace("http://", "ws://").replace("https://", "wss://");
  }

  connect(ticketId, token) {
    if (!ticketId) throw new Error("ticketId is required");
    if (!token) throw new Error("token is required");

    this.disconnect();

    this.ticketId = ticketId;
    this.token = token;
    this.manuallyClosed = false;
    this.reconnectAttempts = 0;

    const wsUrl = `${this.getWsBaseUrl()}/ws/chat/${ticketId}/?token=${encodeURIComponent(token)}`;
    this.socket = new WebSocket(wsUrl);

    this.socket.onopen = () => {
      this.reconnectAttempts = 0;
      if (this.openHandler) this.openHandler();
    };

    this.socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (this.messageHandler) this.messageHandler(data);
      } catch (error) {
        console.error("Failed to parse websocket message", error);
      }
    };

    this.socket.onerror = (event) => {
      if (this.errorHandler) this.errorHandler(event);
    };

    this.socket.onclose = (event) => {
      console.log(
        `WebSocket closed: code=${event.code} reason=${event.reason}`,
      );
      if (this.closeHandler) {
        this.closeHandler(event);
      }
      if (
        !this.manuallyClosed &&
        (event.code === 1006 || event.code === 1001 || event.code === 1011) &&
        this.reconnectAttempts < this.maxReconnectAttempts
      ) {
        this.reconnectAttempts++;
        const delay = Math.min(
          this.baseDelay * this.reconnectAttempts,
          this.maxDelay,
        );
        setTimeout(() => {
          this.connect(this.ticketId, this.token);
        }, delay);
      }
    };

    return this.socket;
  }

  send(message) {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN) {
      throw new Error("Chat connection is not open");
    }
    this.socket.send(JSON.stringify({ message }));
  }

  disconnect() {
    this.manuallyClosed = true;
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
  }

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

  isConnected() {
    return this.socket && this.socket.readyState === WebSocket.OPEN;
  }
}

const chatService = new ChatService();
export default chatService;
