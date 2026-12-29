import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Plus, Search, Users, X } from 'lucide-react';
import DashboardLayout from '@/shared/layouts/DashboardLayout.jsx';
import { apiClient } from '@/shared/services/axios.js';
import { formatINR, toPaise } from '@/shared/utils/format.js';
import { PERMISSIONS, hasPermission } from '@/shared/constants/rbac.js';
import { queryClient } from '@/shared/services/queryClient.js';
import { useAuthStore } from '@/shared/stores/authStore.js';
import { EmptyState, ErrorState, SkeletonTable } from '@/shared/components/StateViews.jsx';

export default function CustomersPage() {
  const user = useAuthStore((s) => s.user);
  const canWrite = hasPermission(user?.role, PERMISSIONS.CUSTOMER_WRITE);

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    type: 'retail',
    name: '',
    phone: '',
    email: '',
    gstin: '',
    state: '',
    address: '',
    creditLimitRupees: '0',
    creditDueDays: '0',
  });
  const [formError, setFormError] = useState('');

  const customersQuery = useQuery({
    queryKey: ['customers', { search, typeFilter }],
    queryFn: () =>
      apiClient.get('/customers', {
        params: {
          search: search.trim() || undefined,
          type: typeFilter || undefined,
          limit: 50,
        },
      }),
  });

  const createMutation = useMutation({
    mutationFn: (payload) => apiClient.post('/customers', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      setModalOpen(false);
      setForm({
        type: 'retail',
        name: '',
        phone: '',
        email: '',
        gstin: '',
        state: '',
        address: '',
        creditLimitRupees: '0',
        creditDueDays: '0',
      });
      setFormError('');
    },
    onError: (err) => setFormError(err?.message || 'Could not add customer'),
  });

  const customers = customersQuery.data?.data?.customers || [];

  return (
    <DashboardLayout
      title="Customers"
      actions={
        canWrite ? (
          <button
            type="button"
            onClick={() => {
              setFormError('');
              setModalOpen(true);
            }}
            className="btn btn-primary"
          >
            <Plus size={18} strokeWidth={1.75} />
            <span>Add Buyer</span>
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
              placeholder="Search by phone, name, or GSTIN..."
              className="input pl-10"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="input w-44"
          >
            <option value="">All Types</option>
            <option value="retail">Retail</option>
            <option value="wholesale">Wholesale</option>
          </select>
        </div>

        {customersQuery.isLoading ? (
          <SkeletonTable rows={6} cols={6} />
        ) : customersQuery.isError ? (
          <ErrorState
            title="Could not load customers"
            message={customersQuery.error?.message}
            onRetry={() => customersQuery.refetch()}
          />
        ) : customers.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No buyers found"
            description="Add a retail or wholesale buyer."
          />
        ) : (
          <div className="card overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Phone / GSTIN</th>
                  <th className="amount">Orders</th>
                  <th className="amount">Credit Limit</th>
                  <th className="amount">Balance Due</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td className="font-semibold">
                      <Link to={`/customers/${c.id}`} className="hover:text-[var(--primary)]">
                        {c.name}
                      </Link>
                    </td>
                    <td>
                      <span className="badge uppercase">{c.type || 'retail'}</span>
                    </td>
                    <td>
                      <div>{c.phone}</div>
                      {c.gstin && <div className="caption">{c.gstin}</div>}
                    </td>
                    <td className="amount">{c.ordersCount || 0}</td>
                    <td className="amount">{formatINR(c.creditLimitPaise || 0)}</td>
                    <td
                      className={`amount ${
                        (c.outstandingPaise || 0) > 0 ? 'text-[var(--danger)]' : ''
                      }`}
                    >
                      {formatINR(c.outstandingPaise || 0)}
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
              createMutation.mutate({
                type: form.type,
                priceLevel: form.type,
                name: form.name.trim(),
                phone: form.phone.trim(),
                email: form.email.trim() || undefined,
                gstin: form.gstin.trim().toUpperCase() || undefined,
                state: form.state.trim() || undefined,
                address: form.address.trim() || undefined,
                creditLimitPaise: toPaise(form.creditLimitRupees),
                creditDueDays: Math.max(0, Math.round(Number(form.creditDueDays) || 0)),
              });
            }}
            className="card w-full max-w-lg space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h2 className="h2">Add Buyer</h2>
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

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-sm font-medium">Buyer Type</label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="input"
                >
                  <option value="retail">Retail</option>
                  <option value="wholesale">Wholesale</option>
                </select>
              </div>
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
                <label className="mb-1 block text-sm font-medium">Phone *</label>
                <input
                  required
                  minLength={7}
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="9876543210"
                  className="input"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">GSTIN (Wholesale)</label>
                <input
                  maxLength={15}
                  value={form.gstin}
                  onChange={(e) => setForm({ ...form, gstin: e.target.value })}
                  className="input"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">State</label>
                <input
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  placeholder="Tamil Nadu"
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
                <label className="mb-1 block text-sm font-medium">Credit Limit (₹)</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={form.creditLimitRupees}
                  onChange={(e) => setForm({ ...form, creditLimitRupees: e.target.value })}
                  className="input amount"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Due Days</label>
                <input
                  type="number"
                  min="0"
                  value={form.creditDueDays}
                  onChange={(e) => setForm({ ...form, creditDueDays: e.target.value })}
                  className="input amount"
                />
              </div>
              <div className="col-span-2">
                <label className="mb-1 block text-sm font-medium">Address</label>
                <input
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="input"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setModalOpen(false)} className="btn">
                Cancel
              </button>
              <button type="submit" disabled={createMutation.isPending} className="btn btn-primary">
                {createMutation.isPending ? 'Saving...' : 'Save Buyer'}
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
