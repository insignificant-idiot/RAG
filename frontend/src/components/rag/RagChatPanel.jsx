// components/rag/RagChatPanel.jsx
import { useEffect, useRef, useState } from "react";
import { Send, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";

import useRagStore from "../../store/rag.store";
import Button from "../ui/Button";
import Textarea from "../ui/Textarea";
import ChatMessages from "../chat/ChatMessages";

export default function RagChatPanel() {
  const {
    messages,
    isConnected,
    isConnecting,
    error,
    connect,
    disconnect,
    sendQuery,
    retry,
    reconnectAttempts,
    maxReconnectAttempts,
  } = useRagStore();

  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef(null);

  // Connect once on mount, disconnect on unmount
  useEffect(() => {
    connect();
    return () => disconnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto‑scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || !isConnected) return;
    try {
      setIsSending(true);
      sendQuery(trimmed);
      setInput("");
    } catch (error) {
      toast.error(error.message || "Failed to send message");
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Determine connection status label
  const status = isConnecting
    ? { label: "Connecting", className: "border-amber-600 text-amber-500" }
    : isConnected
      ? { label: "Connected", className: "border-emerald-600 text-emerald-500" }
      : { label: "Disconnected", className: "border-red-600 text-red-500" };

  // Show a retry button if attempts exceeded and not connected
  const showRetry =
    !isConnected && !isConnecting && reconnectAttempts >= maxReconnectAttempts;

  const formattedMessages = messages.map((msg) => ({
    message: msg.content,
    sender_role: msg.role === "user" ? "USER" : "AI",
    role: msg.role,
    timestamp: msg.timestamp || new Date().toISOString(),
    sender_id: msg.role === "user" ? "me" : "ai",
  }));

  return (
    <div className="flex h-full flex-col border border-(--color-border) bg-(--color-surface)">
      {/* Header */}
      <div className="border-b border-(--color-border) p-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold tracking-tight text-(--color-foreground)">
              AI Knowledge Base Chat
            </h3>
            <p className="text-sm text-foreground-muted">
              Ask questions about documentation
            </p>
          </div>
          <span
            className={`
              border px-3 py-1 font-mono text-[10px] uppercase tracking-wider
              ${status.className}
            `}
          >
            {status.label}
          </span>
        </div>
      </div>

      {/* Error / Retry banner */}
      {error && (
        <div className="border-b border-red-700 bg-red-950/20 px-5 py-3">
          <p className="font-mono text-xs uppercase tracking-wider text-red-500">
            Error
          </p>
          <p className="mt-1 text-sm text-red-400">{error}</p>
          {showRetry && (
            <Button
              onClick={retry}
              size="sm"
              className="mt-2"
              variant="outline"
            >
              <RefreshCw size={14} className="mr-1" />
              Retry Connection
            </Button>
          )}
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-hidden">
        <div className="h-full overflow-y-auto p-4">
          {formattedMessages.length === 0 ? (
            <div className="flex h-full items-center justify-center">
              <p className="text-sm text-foreground-muted">
                Ask a question about the knowledge base
              </p>
            </div>
          ) : (
            <ChatMessages messages={formattedMessages} />
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input area */}
      <div className="border-t border-(--color-border) p-5">
        <div className="flex gap-3">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={2}
            disabled={!isConnected || isConnecting || isSending}
            className="flex-1"
            placeholder={
              isConnected ? "Type your question..." : "Connecting..."
            }
          />
          <Button
            onClick={handleSend}
            disabled={
              !isConnected || isConnecting || isSending || !input.trim()
            }
            loading={isSending}
            className="shrink-0 self-end"
          >
            <Send size={16} />
          </Button>
        </div>
        <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-foreground-muted">
          Press Enter to send · Shift+Enter for newline
        </p>
      </div>
    </div>
  );
}
