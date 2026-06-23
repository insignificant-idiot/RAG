import { useMemo } from "react";
import { X } from "lucide-react";
import TicketCard from "./TicketCard";
import Input from "../ui/Input";
import Select from "../ui/Select";
import Spinner from "../ui/Spinner";
import Button from "../ui/Button";

export default function TicketList({
  tickets = [],
  selectedTicketId,
  onSelect,
  search = "",
  onSearchChange,
  status = "",
  onStatusChange,
  loading = false,
  title = "Tickets",
  unreadMap = {},
}) {
  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) => {
      const matchesSearch =
        !search || ticket.subject?.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = !status || ticket.status === status;
      return matchesSearch && matchesStatus;
    });
  }, [tickets, search, status]);

  const handleReset = () => {
    if (onSearchChange) onSearchChange("");
    if (onStatusChange) onStatusChange("");
  };

  const hasFilters = search || status;

  return (
    <div className="flex h-full flex-col border border-(--color-border) bg-(--color-surface)">
      {/* Header */}
      <div className="border-b border-(--color-border) p-5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-mono text-sm font-bold uppercase tracking-wider">
            {title}
          </h2>
          <span className="font-mono text-xs text-foreground-muted">
            {filteredTickets.length}
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="space-y-4 border-b border-(--color-border) p-5">
        <div className="flex items-center gap-2">
          <div className="flex-1">
            <Input
              placeholder="Search tickets..."
              value={search}
              onChange={(e) => onSearchChange?.(e.target.value)}
            />
          </div>
          {hasFilters && (
            <Button
              onClick={handleReset}
              className="shrink-0 p-2 text-foreground-muted hover:text-(--color-foreground)"
              title="Reset filters"
            >
              <X size={16} />
            </Button>
          )}
        </div>
        <Select
          value={status}
          onChange={(e) => onStatusChange?.(e.target.value)}
          placeholder="All statuses"
          options={["Open", "In Progress", "Closed"]}
        />
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <Spinner centered label="Loading tickets..." />
        ) : filteredTickets.length === 0 ? (
          <div className="p-8 text-center">
            <p className="font-mono text-sm uppercase tracking-wider text-foreground-muted">
              No tickets found
            </p>
          </div>
        ) : (
          <div className="space-y-2 p-3">
            {filteredTickets.map((ticket) => (
              <TicketCard
                key={ticket.id}
                ticket={ticket}
                selected={selectedTicketId === ticket.id}
                onClick={() => onSelect?.(ticket)}
                unread={unreadMap[ticket.id] || false}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
