import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Plus, Search, Truck, X } from 'lucide-react';
import DashboardLayout from '@/shared/layouts/DashboardLayout.jsx';
import { apiClient } from '@/shared/services/axios.js';
import { formatINR, fromPaise, toPaise } from '@/shared/utils/format.js';
import { PERMISSIONS, hasPermission } from '@/shared/constants/rbac.js';
import { queryClient } from '@/shared/services/queryClient.js';
import { useAuthStore } from '@/shared/stores/authStore.js';
import { EmptyState, ErrorState, SkeletonTable } from '@/shared/components/StateViews.jsx';

const EMPTY_FORM = {
  name: '',
  contactPerson: '',
  phone: '',
  email: '',
  gstin: '',
  address: '',
  city: '',
  state: '',
  paymentTerms: '',
  openingBalanceRupees: '0',
  notes: '',
};

export default function SuppliersPage() {
  const user = useAuthStore((s) => s.user);
  const canWrite = hasPermission(user?.role, PERMISSIONS.PURCHASE_WRITE);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');

  const suppliersQuery = useQuery({
    queryKey: ['suppliers', { search, statusFilter }],
    queryFn: () =>
      apiClient.get('/suppliers', {
        params: {
          search: search.trim() || undefined,
          status: statusFilter,
        },
      }),
  });

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editing
        ? apiClient.patch(`/suppliers/${editing.id}`, payload)
        : apiClient.post('/suppliers', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['suppliers'] });
      setModalOpen(false);
      setEditing(null);
      setForm(EMPTY_FORM);
      setFormError('');
    },
    onError: (err) => setFormError(err?.message || 'Could not save supplier'),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }) => apiClient.patch(`/suppliers/${id}`, { isActive }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['suppliers'] }),
  });

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (s) => {
    setEditing(s);
    setForm({
      name: s.name || '',
      contactPerson: s.contactPerson || '',
      phone: s.phone || '',
      email: s.email || '',
      gstin: s.gstin || '',
      address: s.address || '',
      city: s.city || '',
      state: s.state || '',
      paymentTerms: s.paymentTerms || '',
      openingBalanceRupees: fromPaise(s.openingBalancePaise || 0),
      notes: s.notes || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const suppliers = suppliersQuery.data?.data?.suppliers || [];

  return (
    <DashboardLayout
      title="Suppliers"
      actions={
        canWrite ? (
          <button type="button" onClick={openCreate} className="btn btn-primary">
            <Plus size={18} strokeWidth={1.75} />
            <span>Add Supplier</span>
          </button>
        ) : null
      }
    >
      <div className="space-y-4">
        <div className="card flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search
              size={18}
              strokeWidth={1.75}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, phone, GSTIN, or city..."
              className="input pl-10"
            />
          </div>
          <select
            aria-label="Supplier status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input w-40"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {suppliersQuery.isLoading ? (
          <SkeletonTable rows={6} cols={6} />
        ) : suppliersQuery.isError ? (
          <ErrorState
            title="Could not load suppliers"
            message={suppliersQuery.error?.message}
            onRetry={() => suppliersQuery.refetch()}
          />
        ) : suppliers.length === 0 ? (
          <EmptyState
            icon={Truck}
            title="No suppliers found"
            description={
              search || statusFilter !== 'all'
                ? 'Try clearing your search or status filter.'
                : 'Add your first garment or fabric supplier.'
            }
            action={
              canWrite ? (
                <button type="button" onClick={openCreate} className="btn btn-primary">
                  <Plus size={18} strokeWidth={1.75} />
                  <span>Add Supplier</span>
                </button>
              ) : null
            }
          />
        ) : (
          <div className="card overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Supplier</th>
                  <th>Phone</th>
                  <th>GSTIN</th>
                  <th>City</th>
                  <th className="amount">Outstanding</th>
                  <th>Status</th>
                  {canWrite && <th className="text-right">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {suppliers.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <Link
                        to={`/purchasing/suppliers/${s.id}`}
                        className="font-semibold hover:text-[var(--primary)]"
                      >
                        {s.name}
                      </Link>
                      {s.contactPerson && <div className="caption">{s.contactPerson}</div>}
                    </td>
                    <td>{s.phone}</td>
                    <td className="caption">{s.gstin || '—'}</td>
                    <td>{s.city || '—'}</td>
                    <td
                      className={`amount ${
                        (s.outstandingPaise || 0) > 0 ? 'text-[var(--danger)]' : ''
                      }`}
                    >
                      {formatINR(s.outstandingPaise || 0)}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          s.isActive ? 'text-[var(--success)]' : 'text-[var(--muted)]'
                        }`}
                      >
                        {s.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    {canWrite && (
                      <td className="text-right">
                        <div className="inline-flex gap-2">
                          <button type="button" onClick={() => openEdit(s)} className="btn">
                            Edit
                          </button>
                          <button
                            type="button"
                            disabled={toggleMutation.isPending}
                            onClick={() =>
                              toggleMutation.mutate({ id: s.id, isActive: !s.isActive })
                            }
                            className={`btn ${s.isActive ? 'btn-danger' : ''}`}
                          >
                            {s.isActive ? 'Deactivate' : 'Reactivate'}
                          </button>
                        </div>
                      </td>
                    )}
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
              saveMutation.mutate({
                name: form.name.trim(),
                contactPerson: form.contactPerson.trim(),
                phone: form.phone.trim(),
                email: form.email.trim(),
                gstin: form.gstin.trim().toUpperCase(),
                address: form.address.trim(),
                city: form.city.trim(),
                state: form.state.trim(),
                paymentTerms: form.paymentTerms.trim(),
                ...(editing ? {} : { openingBalancePaise: toPaise(form.openingBalanceRupees) }),
                notes: form.notes.trim(),
              });
            }}
            className="card max-h-[90vh] w-full max-w-2xl overflow-y-auto space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h2 className="h2">{editing ? 'Edit Supplier' : 'Add Supplier'}</h2>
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
                <label className="mb-1 block text-sm font-medium">Supplier Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Contact Person</label>
                <input
                  value={form.contactPerson}
                  onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
                  className="input"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Phone *</label>
                <input
                  required
                  minLength={7}
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="input"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="input"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">GSTIN</label>
                <input
                  maxLength={15}
                  value={form.gstin}
                  onChange={(e) => setForm({ ...form, gstin: e.target.value })}
                  className="input"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Payment Terms</label>
                <input
                  value={form.paymentTerms}
                  onChange={(e) => setForm({ ...form, paymentTerms: e.target.value })}
                  placeholder="Net 30 days / COD"
                  className="input"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">City</label>
                <input
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="input"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">State</label>
                <input
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="input"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm font-medium">Address</label>
                <input
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="input"
                />
              </div>
              {!editing && (
                <div>
                  <label className="mb-1 block text-sm font-medium">Opening Balance (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.openingBalanceRupees}
                    onChange={(e) => setForm({ ...form, openingBalanceRupees: e.target.value })}
                    className="input amount"
                  />
                </div>
              )}
              <div className={editing ? 'sm:col-span-2' : ''}>
                <label className="mb-1 block text-sm font-medium">Notes</label>
                <input
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="input"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setModalOpen(false)} className="btn">
                Cancel
              </button>
              <button type="submit" disabled={saveMutation.isPending} className="btn btn-primary">
                {saveMutation.isPending ? 'Saving...' : 'Save Supplier'}
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
