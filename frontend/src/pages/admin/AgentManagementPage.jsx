import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Eye, Plus } from "lucide-react";

import useAdminStore from "../../store/admin.store";

import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import AgentModal from "../../components/admin/AgentModal";
import DetailModal from "../../components/common/DetailModal";
import PageHeader from "../../components/common/PageHeader";

export default function AgentManagementPage() {
  const { agents, fetchAgents, deleteAgent, isSubmitting } = useAdminStore();

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAgent, setEditingAgent] = useState(null);
  const [viewingAgent, setViewingAgent] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    agent: null,
  });

  /* Load Agents */
  const loadAgents = useCallback(async () => {
    try {
      await fetchAgents();
    } catch (error) {
      toast.error(error?.response?.data?.detail || "Failed to load agents");
    }
  }, [fetchAgents]);

  useEffect(() => {
    loadAgents();
  }, [loadAgents]);

  /* Filtering */
  const filteredAgents = agents.filter(
    (agent) =>
      agent.email?.toLowerCase().includes(search.toLowerCase()) ||
      agent.employee_id?.toLowerCase().includes(search.toLowerCase()),
  );

  /* Modal Handlers */
  const handleCreate = () => {
    setEditingAgent(null);
    setModalOpen(true);
  };

  const handleEdit = (agent) => {
    setEditingAgent(agent);
    setModalOpen(true);
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setEditingAgent(null);
  };

  const handleModalSuccess = () => {
    handleModalClose();
    loadAgents();
  };

  const handleView = (agent) => {
    setViewingAgent(agent);
  };

  /* Delete */
  const handleDeleteClick = (agent) => {
    setConfirmDialog({ open: true, agent });
  };

  const handleConfirmDelete = async () => {
    const agent = confirmDialog.agent;
    if (!agent) return;
    try {
      await deleteAgent(agent.id);
      toast.success("Agent deleted");
    } catch (error) {
      toast.error(error?.response?.data?.detail || "Failed to delete agent");
    } finally {
      setConfirmDialog({ open: false, agent: null });
    }
  };

  const handleCancelDelete = () => {
    setConfirmDialog({ open: false, agent: null });
  };

  return (
    <div className="min-h-screen bg-(--color-background) text-(--color-foreground)">
      <div className="mx-auto max-w-7xl p-4 md:p-6">
        <PageHeader
          title="Agent Management"
          description="Create and manage support agents."
          actions={
            <Button onClick={handleCreate}>
              <Plus size={16} />
              New Agent
            </Button>
          }
        />

        {/* Search */}
        <Card className="mb-6 p-4">
          <Input
            placeholder="Search by email or employee ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </Card>

        {/* Agent List */}
        {filteredAgents.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-sm text-foreground-muted">No agents found.</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredAgents.map((agent) => (
              <Card key={agent.id} className="p-4">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="font-medium text-(--color-foreground)">
                      {agent.email}
                    </p>
                    <p className="mt-1 text-sm text-foreground-muted">
                      Department: {agent.department}
                    </p>
                    <p className="text-sm text-foreground-muted">
                      Employee ID: {agent.employee_id}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="secondary"
                      onClick={() => handleView(agent)}
                    >
                      <Eye size={16} />
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => handleEdit(agent)}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => handleDeleteClick(agent)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Modals */}
        <AgentModal
          open={modalOpen}
          onClose={handleModalClose}
          onSuccess={handleModalSuccess}
          agent={editingAgent}
        />

        <DetailModal
          open={!!viewingAgent}
          onClose={() => setViewingAgent(null)}
          title={viewingAgent?.email || ""}
          subtitle="Agent Details"
          content={
            <div className="space-y-2">
              <p>
                <span className="font-mono text-xs uppercase tracking-wider text-foreground-muted">
                  Department:
                </span>{" "}
                {viewingAgent?.department}
              </p>
              <p>
                <span className="font-mono text-xs uppercase tracking-wider text-foreground-muted">
                  Employee ID:
                </span>{" "}
                {viewingAgent?.employee_id}
              </p>
            </div>
          }
        />

        <ConfirmDialog
          open={confirmDialog.open}
          title="Delete Agent"
          description={`Are you sure you want to delete ${confirmDialog.agent?.email}? This action cannot be undone.`}
          confirmText="Delete"
          cancelText="Cancel"
          loading={isSubmitting}
          onConfirm={handleConfirmDelete}
          onCancel={handleCancelDelete}
        />
      </div>
    </div>
  );
}
