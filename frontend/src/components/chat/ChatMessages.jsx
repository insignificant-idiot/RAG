import { useEffect, useRef } from "react";
import useAuth from "../../hooks/useAuth";
import cn from "../../utils/cn";

export default function ChatMessages({ messages = [] }) {
  const bottomRef = useRef(null);
  const { user } = useAuth();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages]);

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return "";
    return new Date(timestamp).toLocaleString();
  };

  const isOwnMessage = (message) => {
    // If sender_id matches current user id
    if (message.sender_id && user?.id) {
      return message.sender_id === user.id;
    }
    // If sender_role is USER and message is from current user
    if (message.sender_role === "USER" && user?.role === "USER") {
      return true;
    }
    // For RAG messages: user role = "user", assistant = "assistant"
    if (message.role === "user") return true;
    if (message.role === "assistant") return false;
    return false;
  };

  if (!messages.length) {
    return (
      <div className="flex h-full items-center justify-center border border-(--color-border) p-8">
        <p className="text-sm text-foreground-muted">No messages yet.</p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-4">
      <div className="flex flex-col space-y-3">
        {messages.map((message, index) => {
          const own = isOwnMessage(message);
          const senderLabel = message.sender_role || message.role || "Unknown";

          return (
            <div
              key={`${message.timestamp}-${index}`}
              className={cn(
                "flex flex-col max-w-[80%]",
                own ? "self-end items-end" : "self-start items-start",
              )}
            >
              <div
                className={cn(
                  "border p-4",
                  own
                    ? "border-blue-600 bg-blue-950/20"
                    : "border-(--color-border) bg-(--color-surface-muted)",
                )}
              >
                <div className="flex items-center gap-3 mt-1.5 px-1">
                  <span className="text-xs text-foreground-muted font-mono uppercase">
                    {senderLabel}
                  </span>
                  <span className="text-xs text-foreground-muted">
                    {formatTimestamp(message.timestamp)}
                  </span>
                </div>
                <p className="whitespace-pre-wrap wrap-break-word text-sm text-(--color-foreground)">
                  {message.message || message.content}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
