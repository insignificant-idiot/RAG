import { useEffect, useRef, useState } from "react";
import { getWsToken } from "../services/wsToken.service";
import useTicketStore from "../store/ticket.store";
import useAdminStore from "../store/admin.store";
import useAuthStore from "../store/auth.store";

export default function useNotification() {
  const socketRef = useRef(null);
  const { refreshTickets } = useTicketStore();
  const { fetchFaqs, fetchKbDocuments } = useAdminStore();
  const { isAuthenticated } = useAuthStore();
  const retryTimeoutRef = useRef(null);
  const isAuthErrorRef = useRef(false);

  const [isWsConnected, setIsWsConnected] = useState(false);

  useEffect(() => {
    let socket = null;

    const connect = async () => {
      if (!isAuthenticated || isAuthErrorRef.current) return;

      try {
        const token = await getWsToken();
        const wsUrl = `${import.meta.env.VITE_API_URL?.replace("http", "ws") || "ws://localhost:8000"}/ws/notifications/?token=${encodeURIComponent(token)}`;
        socket = new WebSocket(wsUrl);
        socketRef.current = socket;

        socket.onopen = () => {
          setIsWsConnected(true);
        };

        socket.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            const type = data.type;
            if (type === "ticket_updated") refreshTickets();
            else if (type === "kb_updated") fetchKbDocuments();
            else if (type === "faq_updated") fetchFaqs();
          } catch {
            /* ignore */
          }
        };

        socket.onclose = (event) => {
          setIsWsConnected(false);
          if (
            !isAuthErrorRef.current &&
            event.code !== 1000 &&
            event.code !== 1001
          ) {
            retryTimeoutRef.current = setTimeout(connect, 5000);
          }
        };

        socket.onerror = () => {
          setIsWsConnected(false);
          socket?.close();
        };
      } catch (error) {
        if (error.response?.status === 401) {
          isAuthErrorRef.current = true;
        } else {
          retryTimeoutRef.current = setTimeout(connect, 5000);
        }
      }
    };

    connect();

    return () => {
      if (retryTimeoutRef.current) clearTimeout(retryTimeoutRef.current);
      if (socketRef.current) {
        socketRef.current.close();
        socketRef.current = null;
      }
      setIsWsConnected(false);
    };
  }, [isAuthenticated, refreshTickets, fetchFaqs, fetchKbDocuments]);

  return { isWsConnected };
}
