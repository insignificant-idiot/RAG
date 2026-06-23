import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Plus } from "lucide-react";

import useTicketStore from "../../store/ticket.store";

import TicketList from "../../components/tickets/TicketList";
import TicketDetailView from "../../components/tickets/TicketDetailView";
import CreateTicketModal from "../../components/tickets/CreateTicketModal";

import PageHeader from "../../components/common/PageHeader";
import Button from "../../components/ui/Button";

export default function TicketPage() {
  const {
    tickets,
    selectedTicket,
    isLoading,
    unread,

    fetchTickets,
    fetchTicket,
  } = useTicketStore();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [createModalOpen, setCreateModalOpen] = useState(false);

  useEffect(() => {
    const loadTickets = async () => {
      try {
        const data = await fetchTickets();
        if (data?.length > 0 && !selectedTicket) {
          await fetchTicket(data[0].id);
        }
      } catch (error) {
        toast.error(error?.message || "Failed to load tickets");
      }
    };
    loadTickets();
  }, [fetchTickets, fetchTicket, selectedTicket]);

  const handleSelectTicket = async (ticket) => {
    try {
      await fetchTicket(ticket.id);
    } catch (error) {
      toast.error(error?.message || "Failed to load ticket");
    }
  };

  const handleTicketCreated = () => {
    // Modal will close automatically, refresh the list
    fetchTickets();
  };

  return (
    <main className="min-h-screen bg-(--color-background) text-(--color-foreground)">
      <div className="mx-auto max-w-400 px-4 py-6 md:px-6 lg:px-8 lg:py-8">
        <PageHeader
          title="My Tickets"
          description="View existing support requests and create new tickets."
          actions={
            <Button onClick={() => setCreateModalOpen(true)}>
              <Plus size={16} />
              New Ticket
            </Button>
          }
        />

        <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
          {/* LEFT SIDEBAR */}
          <aside className="flex flex-col gap-6">
            <div className="min-h-125 xl:min-h-175">
              <TicketList
                title="My Tickets"
                tickets={tickets}
                selectedTicketId={selectedTicket?.id}
                onSelect={handleSelectTicket}
                search={search}
                onSearchChange={setSearch}
                status={status}
                onStatusChange={setStatus}
                loading={isLoading}
                unreadMap={unread}
              />
            </div>
          </aside>

          {/* MAIN PANEL */}
          <section className="h-full min-h-0 overflow-hidden">
            <div className="border border-(--color-border) bg-(--color-surface) overflow-hidden">
              <TicketDetailView ticket={selectedTicket} />
            </div>
          </section>
        </div>
      </div>

      {/* Create Ticket Modal */}
      <CreateTicketModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSuccess={handleTicketCreated}
      />
    </main>
  );
}
