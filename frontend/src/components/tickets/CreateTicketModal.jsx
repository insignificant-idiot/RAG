import { useState } from "react";
import toast from "react-hot-toast";
import Modal from "../common/Modal";
import Input from "../ui/Input";
import Textarea from "../ui/Textarea";
import Button from "../ui/Button";
import useTicketStore from "../../store/ticket.store";

export default function CreateTicketModal({ open, onClose }) {
  const { createTicket, isCreating } = useTicketStore();
  const [form, setForm] = useState({ subject: "", description: "" });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const next = {};
    if (!form.subject.trim()) next.subject = "Subject is required";
    if (!form.description.trim()) next.description = "Description is required";
    if (form.description.trim().length < 10)
      next.description = "Please provide more details";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      await createTicket({
        subject: form.subject.trim(),
        description: form.description.trim(),
      });
      toast.success("Ticket created successfully");
      setForm({ subject: "", description: "" });
      onClose();
    } catch (error) {
      toast.error(error?.message || "Failed to create ticket");
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Create New Ticket">
      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          label="Subject"
          name="subject"
          placeholder="Brief description of the issue"
          value={form.subject}
          onChange={handleChange}
          error={errors.subject}
        />
        <Textarea
          label="Description"
          name="description"
          placeholder="Describe your issue in detail..."
          rows={6}
          value={form.description}
          onChange={handleChange}
          error={errors.description}
        />
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={isCreating}>
            Create Ticket
          </Button>
        </div>
      </form>
    </Modal>
  );
}
