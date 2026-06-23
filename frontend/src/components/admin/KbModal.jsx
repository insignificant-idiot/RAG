import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import Modal from "../common/Modal";
import Input from "../ui/Input";
import Textarea from "../ui/Textarea";
import Button from "../ui/Button";
import useAdminStore from "../../store/admin.store";

export default function KbModal({
  open,
  onClose,
  onSuccess,
  document: existingDoc,
}) {
  const { createKbDocument, patchKbDocument, isSubmitting } = useAdminStore();
  const [form, setForm] = useState({ title: "", content: "", file: null });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (existingDoc) {
      setForm({
        title: existingDoc.title || "",
        content: existingDoc.content || "",
        file: null,
      });
    } else {
      setForm({ title: "", content: "", file: null });
    }
  }, [existingDoc, open]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleFileChange = (e) => {
    setForm((prev) => ({ ...prev, file: e.target.files[0] }));
  };

  const validate = () => {
    const next = {};
    if (!form.title.trim()) next.title = "Title is required";
    if (!form.file && !form.content.trim())
      next.content = "Content or file is required";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      const payload = form.file ? new FormData() : { ...form };
      if (form.file) {
        payload.append("title", form.title);
        payload.append("content", form.content || "");
        payload.append("file", form.file);
      }
      if (existingDoc) {
        await patchKbDocument(existingDoc.id, payload);
        toast.success("Document updated");
      } else {
        await createKbDocument(payload);
        toast.success("Document created");
      }
      onSuccess?.();
      onClose();
    } catch (error) {
      toast.error(error?.response?.data?.detail || "Operation failed");
    }
  };

  const isEditing = !!existingDoc;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? "Edit Document" : "Create Document"}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Title"
          name="title"
          value={form.title}
          onChange={handleChange}
          error={errors.title}
        />
        <Textarea
          label="Content"
          name="content"
          rows={10}
          value={form.content}
          onChange={handleChange}
          error={errors.content}
        />
        <div>
          <label className="block text-xs font-mono uppercase tracking-wider text-(--color-foreground) mb-1">
            File Attachment
          </label>
          <input
            type="file"
            accept=".txt,.pdf,.docx"
            onChange={handleFileChange}
            className="block w-full text-sm text-foreground-muted
              file:mr-4 file:py-2 file:px-4 file:border-0
              file:text-sm file:font-medium
              file:bg-(--color-surface-muted) file:text-(--color-foreground)
              hover:file:bg-(--color-surface-elevated)"
          />
          {existingDoc?.file && (
            <p className="mt-1 text-xs text-foreground-muted">
              Current file: {existingDoc.file.split("/").pop()}
            </p>
          )}
        </div>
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
