// components/tickets/TicketDetailView.jsx (modified)

import { useEffect, useState } from "react";
import { MessageSquare, CheckCircle } from "lucide-react";
import toast from "react-hot-toast";

import ChatModal from "../chat/ChatModal";
import Button from "../ui/Button";
import Select from "../ui/Select";

import useAuth from "../../hooks/useAuth";
import useTicketStore from "../../store/ticket.store";

export default function TicketDetailView({ ticket }) {
  const { user } = useAuth();
  const { changeStatus, isUpdatingStatus } = useTicketStore();
  const [status, setStatus] = useState("");
  const [chatModalOpen, setChatModalOpen] = useState(false);

  const canUpdateStatus = user?.role === "AGENT" || user?.role === "ADMIN";
  const isOwner = user?.id === ticket?.user_id;

  useEffect(() => {
    setStatus(ticket?.status || "");
  }, [ticket]);

  const handleStatusUpdate = async () => {
    if (!ticket?.id) return;
    try {
      await changeStatus(ticket.id, status);
      toast.success("Status updated");
    } catch (error) {
      toast.error(error?.message || "Failed to update status");
    }
  };

  const handleCloseTicket = async () => {
    if (!ticket?.id) return;
    try {
      await changeStatus(ticket.id, "Closed");
      toast.success("Ticket closed");
    } catch (error) {
      toast.error(error?.message || "Failed to close ticket");
    }
  };

  if (!ticket) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="font-mono text-sm uppercase tracking-wider text-foreground-muted">
          {canUpdateStatus
            ? "Select a ticket from the queue."
            : "Select a ticket to view details."}
        </p>
      </div>
    );
  }

  const isClosed = ticket.status === "Closed";

  return (
    <>
      <div className="flex h-full flex-col">
        {/* Header - more compact */}
        <div className="border-b border-(--color-border) p-4 shrink-0">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h2 className="text-lg font-semibold truncate">
                {ticket.subject}
              </h2>
              <p className="text-sm text-foreground-muted">
                Ticket #{ticket.id}
              </p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-xs text-foreground-muted">Customer</p>
              <p className="text-sm truncate max-w-37.5">
                {ticket.user_email}
              </p>
            </div>
          </div>
        </div>

        {/* Metadata - more compact */}
        <div className="border-b border-(--color-border) p-4 shrink-0">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <p className="text-xs text-foreground-muted">Type</p>
              <p className="text-sm">{ticket.request_type || "-"}</p>
            </div>
            <div>
              <p className="text-xs text-foreground-muted">Priority</p>
              <p className="text-sm">{ticket.priority || "-"}</p>
            </div>
            <div>
              <p className="text-xs text-foreground-muted">Created</p>
              <p className="text-sm">
                {new Date(ticket.created_at).toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-xs text-foreground-muted">Status</p>
              <p className="text-sm">{ticket.status}</p>
            </div>
          </div>
        </div>

        {/* Status Management (agents/admins) */}
        {canUpdateStatus && !isClosed && (
          <div className="border-b border-(--color-border) p-4 shrink-0">
            <div className="flex flex-wrap items-end gap-4">
              <div className="w-48">
                <Select
                  label="Update Status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  options={["Open", "In Progress", "Closed"]}
                />
              </div>
              <Button
                onClick={handleStatusUpdate}
                loading={isUpdatingStatus}
                disabled={!status || status === ticket.status}
              >
                Update Status
              </Button>
            </div>
          </div>
        )}

        {/* Customer Close Button */}
        {isOwner && !isClosed && (
          <div className="border-b border-(--color-border) p-4 shrink-0">
            <Button
              variant="danger"
              onClick={handleCloseTicket}
              loading={isUpdatingStatus}
              className="flex items-center gap-2"
            >
              <CheckCircle size={16} />
              Close Ticket
            </Button>
          </div>
        )}

        {/* Original Request - limited height with scroll */}
        <div className="border-b border-(--color-border) p-4 shrink-0">
          <h3 className="mb-2 text-sm font-semibold">Original Request</h3>
          <div className="min-h-30 max-h-32 overflow-y-auto border border-(--color-border) p-3">
            <p className="whitespace-pre-wrap text-sm text-foreground-muted">
              {ticket.description}
            </p>
          </div>
        </div>

        {/* Chat Trigger with hint */}
        <div className="p-4 shrink-0 border-b border-(--color-border)">
          <div className="flex items-center gap-4 flex-wrap">
            <Button
              onClick={() => setChatModalOpen(true)}
              className="flex items-center gap-2"
              disabled={isClosed}
            >
              <MessageSquare size={16} />
              Open Chat
            </Button>
            {!isClosed && (
              <span className="text-sm text-foreground-muted">
                Click to 'Open Chat' with the customer
              </span>
            )}
            {isClosed && (
              <span className="text-xs text-foreground-muted">
                Ticket closed
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Chat Modal with two‑column layout */}
      <ChatModal
        open={chatModalOpen}
        onClose={() => setChatModalOpen(false)}
        ticket={ticket}
      />
    </>
  );
}
