import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Eye, Plus, RefreshCw } from "lucide-react";

import useAdminStore from "../../store/admin.store";
import useNotification from "../../hooks/useNotification";

import Card from "../../components/ui/Card";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import KbModal from "../../components/admin/KbModal";
import DetailModal from "../../components/common/DetailModal";
import PageHeader from "../../components/common/PageHeader";

export default function KnowledgeBasePage() {
  const {
    kbDocuments,
    fetchKbDocuments,
    deleteKbDocument,
    reindexKnowledgeBase,
    isSubmitting,
    retryKbDocument, // new action
  } = useAdminStore();

  const { isWsConnected } = useNotification(); // get connection status

  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState(null);
  const [viewingDoc, setViewingDoc] = useState(null);
  const [isReindexing, setIsReindexing] = useState(false);
  const [retryingIds, setRetryingIds] = useState([]); // track which docs are being retried
  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    document: null,
  });

  /* Load Documents */
  const loadDocuments = useCallback(async () => {
    try {
      await fetchKbDocuments();
    } catch (error) {
      toast.error(error?.response?.data?.detail || "Failed to load documents");
    }
  }, [fetchKbDocuments]);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  useEffect(() => {
    let interval = null;
    if (!isWsConnected) {
      interval = setInterval(() => {
        loadDocuments();
      }, 30000); // 30 seconds
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isWsConnected, loadDocuments]);

  /* Filtering */
  const filteredDocuments = useMemo(() => {
    const query = search.toLowerCase();
    return kbDocuments.filter(
      (doc) =>
        doc.title?.toLowerCase().includes(query) ||
        doc.content?.toLowerCase().includes(query),
    );
  }, [kbDocuments, search]);

  /* Modal Handlers */
  const handleCreate = () => {
    setEditingDoc(null);
    setModalOpen(true);
  };

  const handleEdit = (doc) => {
    setEditingDoc(doc);
    setModalOpen(true);
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setEditingDoc(null);
  };

  const handleModalSuccess = () => {
    handleModalClose();
    loadDocuments();
  };

  const handleView = (doc) => {
    setViewingDoc(doc);
  };

  /* Delete */
  const handleDeleteClick = (doc) => {
    setConfirmDialog({ open: true, document: doc });
  };

  const handleConfirmDelete = async () => {
    const doc = confirmDialog.document;
    if (!doc) return;
    try {
      await deleteKbDocument(doc.id);
      toast.success("Document deleted");
    } catch (error) {
      toast.error(error?.response?.data?.detail || "Failed to delete document");
    } finally {
      setConfirmDialog({ open: false, document: null });
    }
  };

  const handleCancelDelete = () => {
    setConfirmDialog({ open: false, document: null });
  };

  /* Reindex */
  const handleReindex = async () => {
    try {
      setIsReindexing(true);
      const result = await reindexKnowledgeBase();
      toast.success(result?.message || "Knowledge base re-indexed");
    } catch (error) {
      toast.error(error?.response?.data?.detail || "Failed to re-index");
    } finally {
      setIsReindexing(false);
    }
  };

  /* Retry */
  const handleRetry = async (docId) => {
    try {
      setRetryingIds((prev) => [...prev, docId]);
      await retryKbDocument(docId);
      toast.success("Retry queued");
      await loadDocuments(); // refresh list after retry
    } catch (error) {
      toast.error(error?.response?.data?.detail || "Failed to retry");
    } finally {
      setRetryingIds((prev) => prev.filter((id) => id !== docId));
    }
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
          title="Knowledge Base"
          description="Manage documents used by the AI assistant."
          actions={
            <div className="flex gap-2">
              <Button onClick={handleReindex} loading={isReindexing}>
                Re-index KB
              </Button>
              <Button onClick={handleCreate}>
                <Plus size={16} />
                New Document
              </Button>
            </div>
          }
        />

        {/* Search */}
        <Card className="mb-6 p-4">
          <Input
            placeholder="Search documents..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </Card>

        {/* Document List */}
        {filteredDocuments.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-sm text-foreground-muted">No documents found.</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredDocuments.map((doc) => (
              <Card key={doc.id} className="p-4">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-3 flex-wrap">
                      <h3 className="font-medium text-(--color-foreground)">
                        {doc.title}
                      </h3>
                      <StatusBadge status={doc.status} />
                      {/* Retry button for failed documents */}
                      {doc.status === "failed" && (
                        <Button
                          size="sm"
                          variant="warning"
                          onClick={() => handleRetry(doc.id)}
                          loading={retryingIds.includes(doc.id)}
                          disabled={retryingIds.includes(doc.id)}
                          className="ml-2"
                        >
                          <RefreshCw size={14} className="mr-1" />
                          Retry
                        </Button>
                      )}
                    </div>
                    {doc.created_at && (
                      <p className="mt-1 text-xs text-foreground-muted">
                        Created: {new Date(doc.created_at).toLocaleString()}
                      </p>
                    )}
                    {doc.content && (
                      <p className="mt-2 line-clamp-4 whitespace-pre-wrap text-sm text-foreground-muted">
                        {doc.content}
                      </p>
                    )}
                    {doc.file && (
                      <p className="mt-1 text-xs text-foreground-muted">
                        File: {doc.file.split("/").pop()}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Button variant="secondary" onClick={() => handleView(doc)}>
                      <Eye size={16} />
                    </Button>
                    <Button variant="secondary" onClick={() => handleEdit(doc)}>
                      Edit
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => handleDeleteClick(doc)}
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
        <KbModal
          open={modalOpen}
          onClose={handleModalClose}
          onSuccess={handleModalSuccess}
          document={editingDoc}
        />

        <DetailModal
          open={!!viewingDoc}
          onClose={() => setViewingDoc(null)}
          title={viewingDoc?.title || ""}
          subtitle={`Status: ${viewingDoc?.status || "pending"}`}
          content={viewingDoc?.content || "No content available"}
          footer={
            viewingDoc?.file && (
              <a
                href={viewingDoc.file}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-blue-400 hover:underline"
              >
                Download File
              </a>
            )
          }
        />

        <ConfirmDialog
          open={confirmDialog.open}
          title="Delete Document"
          description={`Delete "${confirmDialog.document?.title}"? This action cannot be undone.`}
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
