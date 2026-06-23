import DetailModal from "../common/DetailModal";

export default function FaqDetailModal({ open, onClose, faq }) {
  if (!faq) return null;
  return (
    <DetailModal
      open={open}
      onClose={onClose}
      title={faq.question}
      subtitle={`Category: ${faq.category || "Uncategorized"}`}
      content={faq.answer}
    />
  );
}
