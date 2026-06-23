import Button from "../ui/Button";

export default function ConfirmDialog({
  open,
  title = "Confirm Action",
  description = "Are you sure you want to continue?",
  confirmText = "Confirm",
  cancelText = "Cancel",
  loading = false,
  onConfirm,
  onCancel,
}) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4">
      <div className="w-full max-w-md border border-(--color-border) bg-(--color-surface)">
        {/* Header */}
        <div className="border-b border-(--color-border) p-5">
          <h2 className="text-lg font-semibold text-(--color-foreground)">
            {title}
          </h2>
        </div>

        {/* Body */}
        <div className="p-5">
          <p className="text-sm text-foreground-muted">{description}</p>
        </div>

        {/* Footer */}
        <div className="flex flex-col gap-2 border-t border-(--color-border) p-4 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onCancel} disabled={loading}>
            {cancelText}
          </Button>

          <Button onClick={onConfirm} loading={loading} disabled={loading}>
            {confirmText}
          </Button>
        </div>
      </div>
    </div>
  );
}
