import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import Modal from "../common/Modal";
import Input from "../ui/Input";
import Textarea from "../ui/Textarea";
import Button from "../ui/Button";
import useAdminStore from "../../store/admin.store";

export default function FaqModal({
  open,
  onClose,
  onSuccess,
  faq: existingFaq,
}) {
  const { createFaq, patchFaq, isSubmitting } = useAdminStore();
  const [form, setForm] = useState({ question: "", answer: "", category: "" });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (existingFaq) {
      setForm({
        question: existingFaq.question || "",
        answer: existingFaq.answer || "",
        category: existingFaq.category || "",
      });
    } else {
      setForm({ question: "", answer: "", category: "" });
    }
  }, [existingFaq, open]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const next = {};
    if (!form.question.trim()) next.question = "Question is required";
    if (!form.answer.trim()) next.answer = "Answer is required";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      if (existingFaq) {
        await patchFaq(existingFaq.id, form);
        toast.success("FAQ updated");
      } else {
        await createFaq(form);
        toast.success("FAQ created");
      }
      onSuccess?.();
      onClose();
    } catch (error) {
      toast.error(error?.response?.data?.detail || "Operation failed");
    }
  };

  const isEditing = !!existingFaq;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? "Edit FAQ" : "Create FAQ"}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Question"
          name="question"
          value={form.question}
          onChange={handleChange}
          error={errors.question}
        />
        <Input
          label="Category"
          name="category"
          value={form.category}
          onChange={handleChange}
        />
        <Textarea
          label="Answer"
          name="answer"
          rows={6}
          value={form.answer}
          onChange={handleChange}
          error={errors.answer}
        />
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting}>
            {isEditing ? "Update" : "Create"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
