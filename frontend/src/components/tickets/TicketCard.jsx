import cn from "../../utils/cn";
import {
  getTicketStatusStyle,
  getTicketPriorityStyle,
} from "../../utils/ticketStyles";

export default function TicketCard({
  ticket,
  selected = false,
  onClick,
  unread = false,
}) {
  if (!ticket) return null;

  const status = ticket.status?.toUpperCase() || "OPEN";
  const priority = ticket.priority?.toUpperCase() || "LOW";
  const statusStyle = getTicketStatusStyle(status);
  const priorityStyle = getTicketPriorityStyle(priority);

  const formatDate = (date) => {
    if (!date) return "";
    return new Date(date).toLocaleString();
  };

  // Combine status and priority styles
  const cardStyles = cn(
    "w-full text-left",
    "border",
    "p-5",
    "transition-all duration-150",
    "bg-(--color-surface)",
    "hover:bg-(--color-surface-muted)",
    "focus:outline-none",
    statusStyle.border,
    priorityStyle.bg,
    selected && "ring-1 ring-(--color-border) shadow-sm",
  );

  return (
    <button type="button" onClick={onClick} className={cardStyles}>
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-2 flex-1 min-w-0">
            <h3 className="line-clamp-2 text-sm font-semibold text-(--color-foreground)">
              {ticket.subject}
            </h3>
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={cn(
                  "inline-flex items-center",
                  "border",
                  "px-2 py-1",
                  "font-mono",
                  "text-[10px]",
                  "uppercase",
                  "tracking-wider",
                  statusStyle.badge,
                )}
              >
                {ticket.status || "Unknown"}
              </span>
              {unread && (
                <span className="inline-flex h-2.5 w-2.5 rounded-full bg-blue-500 animate-pulse" />
              )}
            </div>
          </div>
          <span className="shrink-0 font-mono text-xs text-foreground-muted">
            #{ticket.id}
          </span>
        </div>

        {/* Metadata – no status line (removed duplicate) */}
        <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
          <div>
            <span className="font-mono uppercase text-foreground-muted">
              Type:
            </span>{" "}
            {ticket.request_type || "-"}
          </div>
          <div>
            <span className="font-mono uppercase text-foreground-muted">
              Priority:
            </span>{" "}
            {ticket.priority || "-"}
          </div>
          <div>
            <span className="font-mono uppercase text-foreground-muted">
              Updated:
            </span>{" "}
            {formatDate(ticket.updated_at)}
          </div>
        </div>
      </div>
    </button>
  );
}
