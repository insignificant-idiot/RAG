import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Eye, Plus } from "lucide-react";

import useAdminStore from "../../store/admin.store";

import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import FaqModal from "../../components/admin/FaqModal";
import DetailModal from "../../components/common/DetailModal";
import PageHeader from "../../components/common/PageHeader";

export default function FaqManagementPage() {
  const { faqs, fetchFaqs, deleteFaq, isSubmitting } = useAdminStore();

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState(null);
  const [viewingFaq, setViewingFaq] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    faq: null,
  });

  /* Load FAQs */
  const loadFaqs = useCallback(async () => {
    try {
      await fetchFaqs();
    } catch (error) {
      toast.error(error?.response?.data?.detail || "Failed to load FAQs");
    }
  }, [fetchFaqs]);

  useEffect(() => {
    loadFaqs();
  }, [loadFaqs]);

  /* Filtering */
  const filteredFaqs = useMemo(() => {
    const query = search.toLowerCase();
    return faqs.filter(
      (faq) =>
        faq.question?.toLowerCase().includes(query) ||
        faq.answer?.toLowerCase().includes(query) ||
        faq.category?.toLowerCase().includes(query),
    );
  }, [faqs, search]);

  /* Modal Handlers */
  const handleCreate = () => {
    setEditingFaq(null);
    setModalOpen(true);
  };

  const handleEdit = (faq) => {
    setEditingFaq(faq);
    setModalOpen(true);
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setEditingFaq(null);
  };

  const handleModalSuccess = () => {
    handleModalClose();
    loadFaqs();
  };

  const handleView = (faq) => {
    setViewingFaq(faq);
  };

  /* Delete */
  const handleDeleteClick = (faq) => {
    setConfirmDialog({ open: true, faq });
  };

  const handleConfirmDelete = async () => {
    const faq = confirmDialog.faq;
    if (!faq) return;
    try {
      await deleteFaq(faq.id);
      toast.success("FAQ deleted");
    } catch (error) {
      toast.error(error?.response?.data?.detail || "Failed to delete FAQ");
    } finally {
      setConfirmDialog({ open: false, faq: null });
    }
  };

  const handleCancelDelete = () => {
    setConfirmDialog({ open: false, faq: null });
  };

  /* Status Badge */
  const StatusBadge = ({ status }) => {
    const styles = {
      pending: "border-yellow-500 text-yellow-500 bg-yellow-950/10",
      processing: "border-blue-500 text-blue-400 bg-blue-950/10",
      completed: "border-green-500 text-green-400 bg-green-950/10",
      failed: "border-red-500 text-red-400 bg-red-950/10",
    };
    const className = styles[status] || styles.pending;
    return (
      <span
        className={`inline-flex items-center border px-2 py-1 font-mono text-[10px] uppercase tracking-wider ${className}`}
      >
        {status || "pending"}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-(--color-background) text-(--color-foreground)">
      <div className="mx-auto max-w-7xl p-4 md:p-6">
        <PageHeader
          title="FAQ Management"
          description="Manage public FAQ content."
          actions={
            <Button onClick={handleCreate}>
              <Plus size={16} />
              New FAQ
            </Button>
          }
        />

        {/* Search */}
        <Card className="mb-6 p-4">
          <Input
            placeholder="Search FAQs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </Card>

        {/* FAQ List */}
        {filteredFaqs.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-sm text-foreground-muted">No FAQs found.</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredFaqs.map((faq) => (
              <Card key={faq.id} className="p-4">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-3 flex-wrap">
                      <h3 className="font-medium text-(--color-foreground)">
                        {faq.question}
                      </h3>
                      <StatusBadge status={faq.status} />
                    </div>
                    <p className="mt-2 text-xs text-foreground-muted">
                      Category: {faq.category || "Uncategorized"}
                    </p>
                    <p className="mt-2 line-clamp-3 text-sm text-foreground-muted">
                      {faq.answer}
                    </p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Button variant="secondary" onClick={() => handleView(faq)}>
                      <Eye size={16} />
                    </Button>
                    <Button variant="secondary" onClick={() => handleEdit(faq)}>
                      Edit
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => handleDeleteClick(faq)}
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
        <FaqModal
          open={modalOpen}
          onClose={handleModalClose}
          onSuccess={handleModalSuccess}
          faq={editingFaq}
        />

        <DetailModal
          open={!!viewingFaq}
          onClose={() => setViewingFaq(null)}
          title={viewingFaq?.question || ""}
          subtitle={`Category: ${viewingFaq?.category || "Uncategorized"}`}
          content={viewingFaq?.answer || ""}
        />

        <ConfirmDialog
          open={confirmDialog.open}
          title="Delete FAQ"
          description={`Delete FAQ: "${confirmDialog.faq?.question}"? This action cannot be undone.`}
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
