import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { KeyRound, Plus, Search, UserCog, X } from 'lucide-react';
import DashboardLayout from '@/shared/layouts/DashboardLayout.jsx';
import { apiClient } from '@/shared/services/axios.js';
import { ROLE_LABELS, ROLES } from '@/shared/constants/rbac.js';
import { queryClient } from '@/shared/services/queryClient.js';
import { useAuthStore } from '@/shared/stores/authStore.js';
import { EmptyState, ErrorState, SkeletonTable } from '@/shared/components/StateViews.jsx';

const EMPTY_FORM = {
  name: '',
  phone: '',
  email: '',
  role: ROLES.CASHIER,
  branchIds: [],
  password: '',
  maxDiscountPercent: '0',
};

export default function StaffPage() {
  const actor = useAuthStore((s) => s.user);
  const branches = useAuthStore((s) => s.branches);
  const isOwner = actor?.role === ROLES.OWNER;

  const [search, setSearch] = useState('');
  const [branchFilter, setBranchFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');

  const [resetTarget, setResetTarget] = useState(null);
  const [resetPasswordVal, setResetPasswordVal] = useState('');
  const [notice, setNotice] = useState('');

  const assignableRoles = Object.entries(ROLE_LABELS).filter(([val]) =>
    isOwner ? true : val !== ROLES.OWNER && val !== ROLES.ADMIN
  );

  const staffQuery = useQuery({
    queryKey: ['employees', { search, branchFilter, roleFilter, statusFilter }],
    queryFn: () =>
      apiClient.get('/employees', {
        params: {
          search: search.trim() || undefined,
          branchId: branchFilter || undefined,
          role: roleFilter || undefined,
          status: statusFilter,
        },
      }),
  });

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editing
        ? apiClient.patch(`/employees/${editing.id}`, payload)
        : apiClient.post('/employees', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      setModalOpen(false);
      setEditing(null);
      setForm(EMPTY_FORM);
      setFormError('');
    },
    onError: (err) => setFormError(err?.message || 'Could not save staff member'),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }) => apiClient.patch(`/employees/${id}`, { isActive }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['employees'] }),
    onError: (err) => setFormError(err?.message || 'Could not update status'),
  });

  const resetPasswordMutation = useMutation({
    mutationFn: ({ id, newPassword }) =>
      apiClient.post(`/employees/${id}/reset-password`, { newPassword }),
    onSuccess: () => {
      setResetTarget(null);
      setResetPasswordVal('');
      setNotice('Password reset successfully.');
    },
    onError: (err) => setFormError(err?.message || 'Could not reset password'),
  });

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      branchIds: branches.map((b) => b.id),
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (emp) => {
    setEditing(emp);
    setForm({
      name: emp.name || '',
      phone: emp.phone || '',
      email: emp.email || '',
      role: emp.role || ROLES.CASHIER,
      branchIds: (emp.branchIds || []).map((b) => b.id || b),
      password: '',
      maxDiscountPercent: String(emp.maxDiscountPercent ?? 0),
    });
    setFormError('');
    setModalOpen(true);
  };

  const staff = staffQuery.data?.data?.employees || [];

  return (
    <DashboardLayout
      title="All Staff"
      actions={
        <button type="button" onClick={openCreate} className="btn btn-primary">
          <Plus size={18} strokeWidth={1.75} />
          <span>Add Staff</span>
        </button>
      }
    >
      <div className="space-y-4">
        {notice && (
          <div className="card border-[var(--success)]/40 text-sm text-[var(--success)]">
            {notice}
          </div>
        )}

        <div className="card grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search
              size={18}
              strokeWidth={1.75}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, phone..."
              className="input pl-10"
            />
          </div>

          <select
            aria-label="Filter by branch"
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            className="input"
          >
            <option value="">All Branches</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by role"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="input"
          >
            <option value="">All Roles</option>
            {assignableRoles.map(([val, label]) => (
              <option key={val} value={val}>
                {label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {staffQuery.isLoading ? (
          <SkeletonTable rows={6} cols={6} />
        ) : staffQuery.isError ? (
          <ErrorState
            title="Could not load staff"
            message={staffQuery.error?.message}
            onRetry={() => staffQuery.refetch()}
          />
        ) : staff.length === 0 ? (
          <EmptyState
            icon={UserCog}
            title="No staff found"
            description="Add a staff member or adjust your search and filters."
            action={
              <button type="button" onClick={openCreate} className="btn btn-primary">
                <Plus size={18} strokeWidth={1.75} />
                <span>Add Staff</span>
              </button>
            }
          />
        ) : (
          <div className="card overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Staff Member</th>
                  <th>Role</th>
                  <th>Assigned Branches</th>
                  <th className="amount">Max Disc</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {staff.map((emp) => (
                  <tr key={emp.id}>
                    <td>
                      <Link
                        to={`/staff/${emp.id}`}
                        className="font-semibold hover:text-[var(--primary)]"
                      >
                        {emp.name}
                      </Link>
                      <div className="caption">
                        {emp.email} {emp.phone ? `· ${emp.phone}` : ''}
                      </div>
                    </td>
                    <td>
                      <span className="badge">{ROLE_LABELS[emp.role] || emp.role}</span>
                    </td>
                    <td className="caption">
                      {(emp.branchIds || []).map((b) => b.name || b.code || b).join(', ') || 'All'}
                    </td>
                    <td className="amount">{emp.maxDiscountPercent ?? 0}%</td>
                    <td>
                      <span
                        className={`badge ${
                          emp.isActive ? 'text-[var(--success)]' : 'text-[var(--muted)]'
                        }`}
                      >
                        {emp.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="text-right">
                      <div className="inline-flex flex-wrap justify-end gap-2">
                        <button type="button" onClick={() => openEdit(emp)} className="btn">
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setResetTarget(emp);
                            setResetPasswordVal('');
                            setFormError('');
                          }}
                          className="btn"
                          title="Reset password"
                        >
                          <KeyRound size={18} strokeWidth={1.75} />
                        </button>
                        <button
                          type="button"
                          disabled={toggleMutation.isPending}
                          onClick={() =>
                            toggleMutation.mutate({ id: emp.id, isActive: !emp.isActive })
                          }
                          className={`btn ${emp.isActive ? 'btn-danger' : ''}`}
                        >
                          {emp.isActive ? 'Deactivate' : 'Reactivate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const payload = {
                name: form.name.trim(),
                phone: form.phone.trim(),
                email: form.email.trim(),
                role: form.role,
                branchIds: form.branchIds,
                maxDiscountPercent: Math.min(100, Math.max(0, Number(form.maxDiscountPercent) || 0)),
              };
              if (!editing) payload.password = form.password;
              saveMutation.mutate(payload);
            }}
            className="card w-full max-w-lg space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h2 className="h2">{editing ? 'Edit Staff' : 'Add Staff'}</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close"
                className="btn"
              >
                <X size={18} strokeWidth={1.75} />
              </button>
            </div>
            {formError && <div className="text-sm text-[var(--danger)]">{formError}</div>}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium">Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Phone</label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="input"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Email *</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="input"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Role *</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="input"
                >
                  {assignableRoles.map(([val, label]) => (
                    <option key={val} value={val}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              {!editing && (
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Temporary Password (min 8) *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="input"
                  />
                </div>
              )}
              <div>
                <label className="mb-1 block text-sm font-medium">Max Discount %</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={form.maxDiscountPercent}
                  onChange={(e) => setForm({ ...form, maxDiscountPercent: e.target.value })}
                  className="input amount"
                />
              </div>
            </div>

            {branches.length > 0 && (
              <div>
                <div className="mb-1.5 text-sm font-medium">Assigned Branches</div>
                <div className="flex flex-wrap gap-3">
                  {branches.map((b) => {
                    const checked = form.branchIds.includes(b.id);
                    return (
                      <label key={b.id} className="flex items-center gap-1.5 text-sm">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              branchIds: e.target.checked
                                ? [...prev.branchIds, b.id]
                                : prev.branchIds.filter((id) => id !== b.id),
                            }))
                          }
                        />
                        <span>{b.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setModalOpen(false)} className="btn">
                Cancel
              </button>
              <button type="submit" disabled={saveMutation.isPending} className="btn btn-primary">
                {saveMutation.isPending ? 'Saving...' : 'Save Staff'}
              </button>
            </div>
          </form>
        </div>
      )}

      {resetTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              resetPasswordMutation.mutate({
                id: resetTarget.id,
                newPassword: resetPasswordVal,
              });
            }}
            className="card w-full max-w-sm space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h2 className="h2">Reset Password — {resetTarget.name}</h2>
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                aria-label="Close"
                className="btn"
              >
                <X size={18} strokeWidth={1.75} />
              </button>
            </div>
            {formError && <div className="text-sm text-[var(--danger)]">{formError}</div>}
            <input
              type="password"
              required
              minLength={8}
              value={resetPasswordVal}
              onChange={(e) => setResetPasswordVal(e.target.value)}
              placeholder="New password (min 8 chars)"
              className="input"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setResetTarget(null)} className="btn">
                Cancel
              </button>
              <button
                type="submit"
                disabled={resetPasswordMutation.isPending}
                className="btn btn-primary"
              >
                Reset
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
