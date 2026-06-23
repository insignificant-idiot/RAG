import { useState } from "react";
import toast from "react-hot-toast";

import Input from "../ui/Input";
import Textarea from "../ui/Textarea";
import Button from "../ui/Button";

import useTicketStore from "../../store/ticket.store";

export default function TicketCreateForm({ onSuccess, onCancel }) {
  const { createTicket, isCreating } = useTicketStore();
  const [form, setForm] = useState({ subject: "", description: "" });
  const [errors, setErrors] = useState({});

  const handleChange = (event) => {
    const { name, value } = event.target;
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

  const resetForm = () => {
    setForm({ subject: "", description: "" });
    setErrors({});
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    try {
      await createTicket({
        subject: form.subject.trim(),
        description: form.description.trim(),
      });
      toast.success("Ticket created successfully");
      resetForm();
      onSuccess?.();
    } catch (error) {
      toast.error(error?.message || "Failed to create ticket");
    }
  };

  return (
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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-mono text-xs uppercase tracking-wider text-foreground-muted">
          Support tickets are reviewed by available agents.
        </p>
        <div className="flex gap-3">
          {onCancel && (
            <Button type="button" variant="secondary" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button type="submit" loading={isCreating}>
            Create Ticket
          </Button>
        </div>
      </div>
    </form>
  );
}
