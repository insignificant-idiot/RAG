// pages/agent/AgentQueuePage.jsx (modified)

import { useEffect, useState, useRef } from "react";
import toast from "react-hot-toast";
import { X } from "lucide-react";

import useTicketStore from "../../store/ticket.store";
import useAuth from "../../hooks/useAuth";

import TicketCard from "../../components/tickets/TicketCard";
import TicketDetailView from "../../components/tickets/TicketDetailView";

import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import Spinner from "../../components/ui/Spinner";
import Button from "../../components/ui/Button";

import PageHeader from "../../components/common/PageHeader";

export default function AgentQueuePage() {
  const { isAuthenticated } = useAuth();
  const {
    queue,
    selectedTicket,
    isLoading,
    unread,
    fetchQueue,
    fetchAgentTicket,
  } = useTicketStore();

  const [filters, setFilters] = useState({
    search: "",
    status: "",
    priority: "",
    request_type: "",
  });
  const initialLoadDone = useRef(false);

  // Debounced filter + initial load
  useEffect(() => {
    if (!isAuthenticated) return;

    const timeout = setTimeout(async () => {
      try {
        const data = await fetchQueue(filters);
        if (data?.length > 0 && !selectedTicket && !initialLoadDone.current) {
          await fetchAgentTicket(data[0].id);
          initialLoadDone.current = true;
        }
      } catch (error) {
        if (error.response?.status !== 401) {
          toast.error(error?.message || "Failed to load queue");
        }
      }
    }, 300);
    return () => clearTimeout(timeout);
  }, [filters, fetchQueue, fetchAgentTicket, isAuthenticated]);

  const handleSelectTicket = async (ticket) => {
    try {
      await fetchAgentTicket(ticket.id);
    } catch (error) {
      if (error.response?.status !== 401) {
        toast.error(error?.message || "Failed to load ticket");
      }
    }
  };

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const resetFilters = () => {
    setFilters({
      search: "",
      status: "",
      priority: "",
      request_type: "",
    });
  };

  const hasFilters =
    filters.search ||
    filters.status ||
    filters.priority ||
    filters.request_type;

  return (
    <div className="min-h-screen bg-(--color-background) text-(--color-foreground)">
      <div className="mx-auto max-w-7xl px-4 py-6 md:px-6 lg:px-8 lg:py-8">
        <PageHeader
          title="Ticket Queue"
          description="View, prioritize and manage incoming support requests."
        />

        {/* Full viewport height container */}
        <div className="h-[calc(100vh-180px)] min-h-150">
          <div className="grid h-full gap-6 xl:grid-cols-[minmax(480px,1fr)_1.5fr]">
            {/* Queue Sidebar - wider and taller */}
            <aside className="flex h-full flex-col border border-(--color-border) bg-(--color-surface) overflow-hidden">
              {/* Filter section with 2-column layout on large screens */}
              <div className="border-b border-(--color-border) p-5 shrink-0">
                <div className="mb-4 flex items-center justify-between">
                  <p className="font-mono text-xs uppercase tracking-[0.2em] text-foreground-muted">
                    Queue Filters
                  </p>
                  {hasFilters && (
                    <Button
                      onClick={resetFilters}
                      className="text-foreground-muted hover:text-(--color-foreground)"
                      title="Reset filters"
                    >
                      <X size={16} />
                    </Button>
                  )}
                </div>

                {/* 2‑column filter grid */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    placeholder="Search tickets..."
                    value={filters.search}
                    onChange={(e) => updateFilter("search", e.target.value)}
                  />
                  <Select
                    value={filters.status}
                    onChange={(e) => updateFilter("status", e.target.value)}
                    placeholder="Status"
                    options={["Open", "In Progress", "Closed"]}
                  />
                  <Select
                    value={filters.priority}
                    onChange={(e) => updateFilter("priority", e.target.value)}
                    placeholder="Priority"
                    options={["High", "Medium", "Low"]}
                  />
                  <Select
                    value={filters.request_type}
                    onChange={(e) =>
                      updateFilter("request_type", e.target.value)
                    }
                    placeholder="Request Type"
                    options={["IT", "HR", "Facilities"]}
                  />
                </div>
              </div>

              {/* Ticket list - height ensures ~7 cards visible */}
              <div className="flex-1 overflow-y-auto min-h-105">
                {isLoading ? (
                  <Spinner centered label="Loading queue..." />
                ) : queue.length === 0 ? (
                  <div className="p-8 text-center">
                    <p className="font-mono text-sm uppercase tracking-wider text-foreground-muted">
                      No tickets found
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2 p-3">
                    {queue.map((ticket) => (
                      <TicketCard
                        key={ticket.id}
                        ticket={ticket}
                        selected={selectedTicket?.id === ticket.id}
                        onClick={() => handleSelectTicket(ticket)}
                        unread={unread[ticket.id] || false}
                      />
                    ))}
                  </div>
                )}
              </div>
            </aside>

            {/* Ticket Detail Panel - no internal scroll, fits viewport */}
            <section className="h-full min-h-0 overflow-hidden">
              <div className="border border-(--color-border) bg-(--color-surface) overflow-hidden">
                <TicketDetailView ticket={selectedTicket} />
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
