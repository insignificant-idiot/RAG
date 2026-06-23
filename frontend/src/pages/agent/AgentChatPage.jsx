import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import { getAgentTicket } from "../../api/tickets.api";
import TicketDetailView from "../../components/tickets/TicketDetailView";

export default function AgentChatPage() {
  const { ticketId } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTicket = async () => {
      try {
        setLoading(true);
        const data = await getAgentTicket(ticketId);
        setTicket(data);
        setError(null);
      } catch {
        setError("Failed to load ticket.");
      } finally {
        setLoading(false);
      }
    };
    if (ticketId) fetchTicket();
  }, [ticketId]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-(--color-background)">
        <div className="text-center">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-foreground-muted">
            Loading Ticket
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-(--color-background)">
        <div className="border border-red-700 bg-red-950/20 px-6 py-5">
          <p className="font-mono text-xs uppercase tracking-wider text-red-500">
            Error
          </p>
          <p className="mt-2 text-sm text-red-400">{error}</p>
        </div>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-(--color-background)">
        <div className="text-center">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-foreground-muted">
            Ticket Not Found
          </p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-(--color-background) text-(--color-foreground)">
      <div className="mx-auto max-w-425 px-4 py-6 md:px-6 lg:px-8 lg:py-8">
        {/* Navigation */}
        <div className="mb-6">
          <button
            onClick={() => navigate("/agent/queue")}
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-foreground-muted transition-colors hover:text-(--color-foreground)"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Queue
          </button>
        </div>

        {/* Workspace */}
        <section className="min-h-212.5 border border-(--color-border) bg-(--color-surface)">
          <TicketDetailView ticket={ticket} />
        </section>
      </div>
    </main>
  );
}
