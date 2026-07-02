import { useState, useEffect, useCallback } from 'react';
import { getUsers, createUser, deleteUser, getCurrentUserId } from '../utils/index.js';
import Card from '../components/Card';
import Button from '../components/Button';
import FormField from '../components/FormField';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';
import Skeleton from '../components/Skeleton';
import Alert from '../components/Alert';

/* ───────────────────────────────────────────
   Inline SVG icons (24×24, currentColor, aria-hidden)
   ─────────────────────────────────────────── */

function IconTrash() {
  return (
    <svg
      className="w-4 h-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <line x1="10" y1="11" x2="10" y2="17" />
      <line x1="14" y1="11" x2="14" y2="17" />
    </svg>
  );
}

function IconUserPlus() {
  return (
    <svg
      className="w-5 h-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="8.5" cy="7" r="4" />
      <line x1="20" y1="8" x2="20" y2="14" />
      <line x1="23" y1="11" x2="17" y2="11" />
    </svg>
  );
}

/* ───────────────────────────────────────────
   UserManagementPage
   ─────────────────────────────────────────── */

export default function UserManagementPage() {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');

  /* Create-user modal state */
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createForm, setCreateForm] = useState({
    username: '',
    password: '',
    role: 'user',
  });
  const [createErrors, setCreateErrors] = useState({});
  const [createSubmitting, setCreateSubmitting] = useState(false);
  const [createSuccess, setCreateSuccess] = useState('');

  /* Delete state */
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState('');

  const currentUserId = getCurrentUserId();

  const loadUsers = useCallback(() => {
    setLoading(true);
    setError('');
    try {
      setUsers(getUsers());
    } catch (err) {
      setError('Failed to load users');
      console.error('UserManagementPage loadUsers:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  /* ── Create user ── */

  const handleCreateFieldChange = (field, value) => {
    setCreateForm((prev) => ({ ...prev, [field]: value }));
    setCreateErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const validateCreateForm = () => {
    const errs = {};
    if (!createForm.username || createForm.username.trim().length < 3) {
      errs.username = 'Username must be at least 3 characters';
    }
    if (!createForm.password || createForm.password.length < 6) {
      errs.password = 'Password must be at least 6 characters';
    }
    return errs;
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setCreateSuccess('');

    const errs = validateCreateForm();
    if (Object.keys(errs).length > 0) {
      setCreateErrors(errs);
      return;
    }

    setCreateSubmitting(true);
    try {
      const result = await createUser(
        createForm.username.trim(),
        createForm.password,
        createForm.role
      );
      if (!result.success) {
        setCreateErrors({ form: result.error || 'Failed to create user' });
        return;
      }
      setCreateSuccess(`User "${result.user.username}" created successfully`);
      setCreateForm({ username: '', password: '', role: 'user' });
      setCreateErrors({});
      loadUsers();
      setTimeout(() => {
        setShowCreateModal(false);
        setCreateSuccess('');
      }, 1200);
    } catch (err) {
      setCreateErrors({ form: 'An unexpected error occurred' });
      console.error('UserManagementPage createUser:', err);
    } finally {
      setCreateSubmitting(false);
    }
  };

  const openCreateModal = () => {
    setCreateForm({ username: '', password: '', role: 'user' });
    setCreateErrors({});
    setCreateSuccess('');
    setShowCreateModal(true);
  };

  const closeCreateModal = () => {
    if (createSubmitting) return;
    setShowCreateModal(false);
    setCreateForm({ username: '', password: '', role: 'user' });
    setCreateErrors({});
    setCreateSuccess('');
  };

  /* ── Delete user ── */

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteError('');
    try {
      const result = await deleteUser(deleteTarget.id);
      if (!result.success) {
        setDeleteError(result.error || 'Failed to delete user');
        return;
      }
      setDeleteTarget(null);
      loadUsers();
    } catch (err) {
      setDeleteError('An unexpected error occurred');
      console.error('UserManagementPage deleteUser:', err);
    }
  };

  const isDeleteDisabled = (user) => {
    return user.username === 'admin' || user.id === currentUserId;
  };

  const getDeleteTooltip = (user) => {
    if (user.username === 'admin') return 'Cannot delete default admin';
    if (user.id === currentUserId) return 'Cannot delete yourself';
    return '';
  };

  const formatDate = (iso) => {
    try {
      return new Date(iso).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return iso;
    }
  };

  /* ── Loading skeleton ── */

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton variant="title" className="w-64 mb-2" />
        <Skeleton variant="button" className="w-36" />
        <Card padding="none">
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} variant="card" className="h-14" />
            ))}
          </div>
        </Card>
      </div>
    );
  }

  /* ── Error state ── */

  if (error && users.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-foreground">User Management</h1>
        <Alert variant="error" message={error} />
        <Button variant="secondary" onClick={loadUsers}>
          Retry
        </Button>
      </div>
    );
  }

  /* ── Main render ── */

  return (
    <div className="space-y-6">
      {/* Page heading + Add User button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-3xl font-bold text-foreground">User Management</h1>
        <Button variant="primary" onClick={openCreateModal}>
          <IconUserPlus />
          Add User
        </Button>
      </div>

      {/* Global error banner */}
      {error && (
        <Alert
          variant="error"
          message={error}
          dismissible
          onDismiss={() => setError('')}
        />
      )}

      {/* Delete error */}
      {deleteError && (
        <Alert
          variant="error"
          message={deleteError}
          dismissible
          onDismiss={() => setDeleteError('')}
        />
      )}

      {/* Users table */}
      {users.length === 0 ? (
        <Card padding="lg">
          <EmptyState
            icon={
              <svg
                className="w-12 h-12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            }
            title="No users found"
            description="There should always be at least the default admin user."
            actionLabel="Add User"
            onAction={openCreateModal}
          />
        </Card>
      ) : (
        <Card padding="none">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/50">
                  <th
                    scope="col"
                    className="text-left px-6 py-3 font-medium text-muted"
                  >
                    Username
                  </th>
                  <th
                    scope="col"
                    className="text-left px-6 py-3 font-medium text-muted"
                  >
                    Role
                  </th>
                  <th
                    scope="col"
                    className="text-left px-6 py-3 font-medium text-muted"
                  >
                    Created
                  </th>
                  <th
                    scope="col"
                    className="text-right px-6 py-3 font-medium text-muted"
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/30">
                {users.map((user) => {
                  const disabled = isDeleteDisabled(user);
                  const tooltip = getDeleteTooltip(user);

                  return (
                    <tr
                      key={user.id}
                      className="hover:bg-surface-raised/50 transition-colors"
                    >
                      <td className="px-6 py-3">
                        <span className="font-medium text-foreground">
                          {user.username}
                        </span>
                      </td>
                      <td className="px-6 py-3">
                        <StatusBadge
                          variant={user.role === 'admin' ? 'info' : 'neutral'}
                        >
                          {user.role}
                        </StatusBadge>
                      </td>
                      <td className="px-6 py-3">
                        <span className="text-muted">
                          {formatDate(user.createdAt)}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-right">
                        <div className="relative inline-block">
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={disabled}
                            className={
                              disabled
                                ? 'opacity-30 cursor-not-allowed'
                                : 'text-error hover:bg-error/10'
                            }
                            onClick={() => setDeleteTarget(user)}
                            title={tooltip}
                            aria-label={
                              disabled
                                ? tooltip
                                : `Delete ${user.username}`
                            }
                          >
                            <IconTrash />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* ── Create User Modal ── */}
      <Modal
        isOpen={showCreateModal}
        onClose={closeCreateModal}
        title="Create User"
        size="sm"
      >
        <form onSubmit={handleCreateSubmit} noValidate>
          <div className="space-y-4">
            {createErrors.form && (
              <Alert
                variant="error"
                message={createErrors.form}
                dismissible
                onDismiss={() =>
                  setCreateErrors((prev) => {
                    const next = { ...prev };
                    delete next.form;
                    return next;
                  })
                }
              />
            )}

            {createSuccess && (
              <Alert variant="success" message={createSuccess} />
            )}

            <FormField
              label="Username"
              name="create-username"
              required
              error={createErrors.username}
            >
              {({ id, 'aria-invalid': ariaInvalid, 'aria-describedby': ariaDescribedby, className: inputClass }) => (
                <input
                  id={id}
                  type="text"
                  value={createForm.username}
                  onChange={(e) =>
                    handleCreateFieldChange('username', e.target.value)
                  }
                  aria-invalid={ariaInvalid}
                  aria-describedby={ariaDescribedby}
                  aria-required="true"
                  className={inputClass}
                  placeholder="Enter username"
                  autoComplete="off"
                />
              )}
            </FormField>

            <FormField
              label="Password"
              name="create-password"
              required
              error={createErrors.password}
            >
              {({ id, 'aria-invalid': ariaInvalid, 'aria-describedby': ariaDescribedby, className: inputClass }) => (
                <input
                  id={id}
                  type="password"
                  value={createForm.password}
                  onChange={(e) =>
                    handleCreateFieldChange('password', e.target.value)
                  }
                  aria-invalid={ariaInvalid}
                  aria-describedby={ariaDescribedby}
                  aria-required="true"
                  className={inputClass}
                  placeholder="Enter password"
                  autoComplete="new-password"
                />
              )}
            </FormField>

            <FormField label="Role" name="create-role">
              {({ id, className: inputClass }) => (
                <select
                  id={id}
                  value={createForm.role}
                  onChange={(e) =>
                    handleCreateFieldChange('role', e.target.value)
                  }
                  className={inputClass}
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              )}
            </FormField>
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <Button
              variant="secondary"
              size="sm"
              onClick={closeCreateModal}
              disabled={createSubmitting}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              type="submit"
              loading={createSubmitting}
            >
              Create User
            </Button>
          </div>
        </form>
      </Modal>

      {/* ── Delete Confirm Dialog ── */}
      <ConfirmDialog
        isOpen={deleteTarget !== null}
        onClose={() => {
          setDeleteTarget(null);
          setDeleteError('');
        }}
        onConfirm={handleDelete}
        title="Delete User"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.username}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
      />
    </div>
  );
}
