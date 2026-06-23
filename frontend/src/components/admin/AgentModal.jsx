import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import Modal from "../common/Modal";
import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";
import useAdminStore from "../../store/admin.store";

const DEPARTMENTS = ["IT", "HR", "Facilities"];

export default function AgentModal({
  open,
  onClose,
  onSuccess,
  agent: existingAgent,
}) {
  const { createAgent, patchAgent, isSubmitting } = useAdminStore();
  const [form, setForm] = useState({
    email: "",
    password: "",
    department: "IT",
    employee_id: "",
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (existingAgent) {
      setForm({
        email: existingAgent.email || "",
        password: "",
        department: existingAgent.department || "IT",
        employee_id: existingAgent.employee_id || "",
      });
    } else {
      setForm({
        email: "",
        password: "",
        department: "IT",
        employee_id: "",
      });
    }
  }, [existingAgent, open]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const next = {};
    if (!form.email.trim()) next.email = "Email is required";
    if (!existingAgent && !form.password.trim())
      next.password = "Password is required";
    if (!form.employee_id.trim()) next.employee_id = "Employee ID is required";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      if (existingAgent) {
        // Only update department and employee_id
        await patchAgent(existingAgent.id, {
          department: form.department,
          employee_id: form.employee_id,
        });
        toast.success("Agent updated");
      } else {
        await createAgent(form);
        toast.success("Agent created");
      }
      onSuccess?.();
      onClose();
    } catch (error) {
      toast.error(error?.response?.data?.detail || "Operation failed");
    }
  };

  const isEditing = !!existingAgent;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? "Edit Agent" : "Create Agent"}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Email"
          name="email"
          value={form.email}
          onChange={handleChange}
          disabled={isEditing}
          error={errors.email}
        />
        {!isEditing && (
          <Input
            label="Password"
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            error={errors.password}
          />
        )}
        <Select
          label="Department"
          name="department"
          value={form.department}
          onChange={handleChange}
          options={DEPARTMENTS}
        />
        <Input
          label="Employee ID"
          name="employee_id"
          value={form.employee_id}
          onChange={handleChange}
          error={errors.employee_id}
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
