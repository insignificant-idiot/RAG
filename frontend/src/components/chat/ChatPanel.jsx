import { useEffect } from "react";
import useAuth from "../../hooks/useAuth";
import ChatMessages from "./ChatMessages";
import ChatInput from "./ChatInput";
import useChatStore from "../../store/chat.store";

export default function ChatPanel({ ticket, className = "" }) {
  const { isAuthenticated } = useAuth();
  const { messages, error, loadHistory, clearMessages, connect, disconnect } =
    useChatStore();

  useEffect(() => {
    if (!ticket?.id || !isAuthenticated) {
      disconnect();
      return;
    }
    clearMessages();
    loadHistory(ticket.replies || []);
    connect(ticket.id);

    return () => {
      disconnect();
    };
  }, [
    ticket?.id,
    isAuthenticated,
    connect,
    disconnect,
    loadHistory,
    clearMessages,
  ]);

  if (!ticket) {
    return (
      <div
        className={`flex h-full items-center justify-center border border-(--color-border) bg-(--color-surface) ${className}`}
      >
        <div className="text-center">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-foreground-muted">
            No Conversation Selected
          </p>
          <p className="mt-3 text-sm text-foreground-muted">
            Select a ticket to start chatting.
          </p>
        </div>
      </div>
    );
  }

  return (
    <section
      className={`flex h-full flex-col border border-(--color-border) bg-(--color-surface) ${className}`}
    >
      {error && (
        <div className="border-b border-red-700 bg-red-950/20 px-5 py-3">
          <p className="font-mono text-xs uppercase tracking-wider text-red-500">
            Connection Error
          </p>
          <p className="mt-1 text-sm text-red-400">{error}</p>
        </div>
      )}

      <div className="min-h-0 flex-1 overflow-hidden">
        <ChatMessages messages={messages} />
      </div>

      <ChatInput />
    </section>
  );
}
