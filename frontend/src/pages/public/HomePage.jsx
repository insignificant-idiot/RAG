import { useState } from "react";
import { useNavigate } from "react-router-dom";

import Button from "../../components/ui/Button";
import FaqSearchPanel from "../../components/faq/FaqSearchPanel";
import RagChatPanel from "../../components/rag/RagChatPanel";
import CreateTicketModal from "../../components/tickets/CreateTicketModal";
import PageHeader from "../../components/common/PageHeader";

import useAuth from "../../hooks/useAuth";

export default function HomePage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [ticketModalOpen, setTicketModalOpen] = useState(false);

  const handleContactAgent = () => {
    if (isAuthenticated) {
      setTicketModalOpen(true);
    } else {
      navigate("/login");
    }
  };

  const handleTicketCreated = () => {
    setTicketModalOpen(false);
    // Optionally navigate to tickets page
    navigate("/tickets");
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="mx-auto max-w-7xl px-4 py-10">
        <PageHeader
          title="Helpdesk System"
          description="Search FAQs, chat with the AI knowledge base, or contact a support agent
            if you still need assistance."
        />

        {/* Two-column layout */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <FaqSearchPanel />
          <RagChatPanel />
        </div>

        {/* CTA */}
        <div className="mt-10 flex justify-center">
          <Button onClick={handleContactAgent} className="min-w-70">
            Still cannot find the answer? Contact an Agent
          </Button>
        </div>
      </div>

      {/* Create Ticket Modal */}
      <CreateTicketModal
        open={ticketModalOpen}
        onClose={() => setTicketModalOpen(false)}
        onSuccess={handleTicketCreated}
      />
    </div>
  );
}
