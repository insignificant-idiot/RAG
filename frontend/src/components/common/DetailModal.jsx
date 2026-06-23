import Modal from "./Modal";

export default function DetailModal({
  open,
  onClose,
  title,
  subtitle,
  content,
  footer,
  className = "",
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="lg"
      className={className}
    >
      {subtitle && (
        <p className="mb-4 text-sm text-foreground-muted">{subtitle}</p>
      )}
      <div className="prose prose-invert max-w-none">
        {typeof content === "string" ? (
          <div className="whitespace-pre-wrap text-sm text-(--color-foreground)">
            {content}
          </div>
        ) : (
          content
        )}
      </div>
      {footer && (
        <div className="mt-6 border-t border-(--color-border) pt-4">
          {footer}
        </div>
      )}
    </Modal>
  );
}
