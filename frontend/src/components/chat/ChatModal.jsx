// components/chat/ChatModal.jsx

import Modal from "../common/Modal";
import ChatPanel from "./ChatPanel";

export default function ChatModal({ open, onClose, ticket }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Ticket #${ticket?.id || ""}`}
      size="xl" // use extra large
      className="h-[90vh] max-h-[90vh]"
    >
      <div className="flex h-full gap-6">
        {/* Left: Ticket Details */}
        <div className="w-1/3 shrink-0 border-r border-(--color-border) pr-6 overflow-y-auto">
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-semibold">{ticket?.subject}</h3>
              <p className="text-xs text-foreground-muted">
                Ticket #{ticket?.id}
              </p>
            </div>
            <div>
              <p className="text-xs text-foreground-muted">Customer</p>
              <p className="text-sm">{ticket?.user_email}</p>
            </div>
            <div>
              <p className="text-xs text-foreground-muted">Status</p>
              <p className="text-sm">{ticket?.status}</p>
            </div>
            <div>
              <p className="text-xs text-foreground-muted">Priority</p>
              <p className="text-sm">{ticket?.priority || "-"}</p>
            </div>
            <div>
              <p className="text-xs text-foreground-muted">Description</p>
              <p className="text-sm text-foreground-muted whitespace-pre-wrap max-h-40 overflow-y-auto border border-(--color-border) p-3">
                {ticket?.description}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Chat Panel */}
        <div className="flex-1 min-w-0">
          <ChatPanel ticket={ticket} />
        </div>
      </div>
    </Modal>
  );
}
