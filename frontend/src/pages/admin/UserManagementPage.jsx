import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";

import useAdminStore from "../../store/admin.store";

import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Spinner from "../../components/ui/Spinner";
import ConfirmDialog from "../../components/common/ConfirmDialog";

import PageHeader from "../../components/common/PageHeader";

export default function UserManagementPage() {
  const { users, isLoading, isSubmitting, fetchUsers, deactivateUser } =
    useAdminStore();

  const [search, setSearch] = useState("");
  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    user: null,
  });

  /* Search */
  const loadUsers = useCallback(
    async (searchValue = "") => {
      try {
        await fetchUsers(
          searchValue
            ? {
                search: searchValue,
              }
            : {},
        );
      } catch (error) {
        toast.error(error?.response?.data?.detail || "Failed to load users");
      }
    },
    [fetchUsers],
  );

  useEffect(() => {
    const timeout = setTimeout(() => {
      loadUsers(search);
    }, 400);

    return () => clearTimeout(timeout);
  }, [search, loadUsers]);

  /* Initial Load */
  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  /* Actions */
  const handleDeactivateClick = (user) => {
    setConfirmDialog({
      open: true,
      user,
    });
  };

  const handleConfirmDeactivate = async () => {
    const user = confirmDialog.user;
    if (!user) return;

    try {
      await deactivateUser(user.id);
      toast.success("User deactivated");
    } catch (error) {
      toast.error(error?.response?.data?.detail || "Failed to deactivate user");
    } finally {
      setConfirmDialog({ open: false, user: null });
    }
  };

  const handleCancelDeactivate = () => {
    setConfirmDialog({ open: false, user: null });
  };

  return (
    <div className="min-h-screen bg-(--color-background) text-(--color-foreground)">
      <div className="mx-auto max-w-7xl p-4 md:p-6">
        {/* Header */}
        <PageHeader
          title="User Management"
          description="Manage customer accounts."
        />

        {/* Search */}
        <Card className="mb-6 p-4">
          <Input
            placeholder="Search by email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </Card>

        {/* Loading */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Spinner label="Loading users..." />
          </div>
        ) : users.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-sm text-foreground-muted">No users found.</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {users.map((user) => (
              <Card key={user.id} className="p-4">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="text-sm font-medium text-(--color-foreground)">
                      {user.email}
                    </p>
                    <p className="mt-1 text-xs text-foreground-muted">
                      ID: {user.id}
                    </p>
                    <p className="mt-1 text-xs text-foreground-muted">
                      Status: {user.is_active ? "Active" : "Inactive"}
                    </p>
                  </div>

                  <Button
                    variant="secondary"
                    disabled={!user.is_active || isSubmitting}
                    onClick={() => handleDeactivateClick(user)}
                  >
                    Deactivate
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Confirm Dialog */}
        <ConfirmDialog
          open={confirmDialog.open}
          title="Deactivate User"
          description={`Are you sure you want to deactivate ${confirmDialog.user?.email}? They will no longer be able to log in.`}
          confirmText="Deactivate"
          cancelText="Cancel"
          loading={isSubmitting}
          onConfirm={handleConfirmDeactivate}
          onCancel={handleCancelDeactivate}
        />
      </div>
    </div>
  );
}
