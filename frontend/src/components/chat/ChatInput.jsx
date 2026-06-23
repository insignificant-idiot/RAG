import { useState } from "react";
import toast from "react-hot-toast";

import Button from "../ui/Button";
import Textarea from "../ui/Textarea";

import useChatStore from "../../store/chat.store";

export default function ChatInput() {
  const { sendMessage, isConnected, isConnecting } = useChatStore();

  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);

  const handleSend = async () => {
    const trimmed = message.trim();

    if (!trimmed) {
      return;
    }

    if (!isConnected) {
      toast.error("Chat is not connected.");
      return;
    }

    try {
      setIsSending(true);

      const success = await sendMessage(trimmed);

      if (success) {
        setMessage("");
      }
    } catch (error) {
      toast.error(error?.message || "Failed to send message");
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  const disabled = !isConnected || isConnecting || isSending;

  const connectionStatus = isConnecting
    ? {
        label: "Connecting",
        className: "border-amber-600 text-amber-500",
      }
    : isConnected
      ? {
          label: "Connected",
          className: "border-emerald-600 text-emerald-500",
        }
      : {
          label: "Disconnected",
          className: "border-red-600 text-red-500",
        };

  return (
    <div
      className="
        border-t
        border-(--color-border)
        bg-(--color-surface)
      "
    >
      <div className="p-5 lg:p-6">
        <div className="space-y-5">
          {/* Header */}

          <div className="flex items-center justify-between gap-4">
            <p
              className="
                font-mono
                text-xs
                uppercase
                tracking-[0.2em]
                text-foreground-muted
              "
            >
              Live Conversation
            </p>

            <span
              className={`
                border
                px-3
                py-1

                font-mono
                text-[10px]
                uppercase
                tracking-wider

                ${connectionStatus.className}
              `}
            >
              {connectionStatus.label}
            </span>
          </div>

          {/* Input */}

          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={4}
            disabled={disabled}
            className="font-mono"
            placeholder={
              isConnected ? "Type your response..." : "Chat not connected"
            }
          />

          {/* Footer */}

          <div
            className="
              flex
              flex-col
              gap-4

              sm:flex-row
              sm:items-center
              sm:justify-between
            "
          >
            <p
              className="
                font-mono
                text-xs
                uppercase
                tracking-wider
                text-foreground-muted
              "
            >
              Press Enter to send · Shift+Enter for newline
            </p>

            <Button
              onClick={handleSend}
              disabled={disabled || !message.trim()}
              loading={isSending}
              className="
                w-full
                sm:w-auto
                sm:min-w-40
              "
            >
              Send Message
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
