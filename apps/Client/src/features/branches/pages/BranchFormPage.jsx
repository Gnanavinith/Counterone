import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { ArrowLeft, Eye, EyeOff, Save } from 'lucide-react';
import DashboardLayout from '@/shared/layouts/DashboardLayout.jsx';
import { apiClient } from '@/shared/services/axios.js';
import { queryClient } from '@/shared/services/queryClient.js';
import { ErrorState, SkeletonTable } from '@/shared/components/StateViews.jsx';

export default function BranchFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    code: '',
    type: 'retail',
    gstin: '',
    invoicePrefix: '',
    printerPaperWidthMm: '80',
    phone: '',
    email: '',
    password: '',
    managerName: '',
    address: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const detailQuery = useQuery({
    queryKey: ['branches', id],
    queryFn: () => apiClient.get(`/branches/${id}`),
    enabled: isEdit,
  });

  useEffect(() => {
    const branch = detailQuery.data?.data?.branch;
    if (branch) {
      setForm({
        name: branch.name || '',
        code: branch.code || '',
        type: branch.type || 'retail',
        gstin: branch.gstin || '',
        invoicePrefix: branch.invoicePrefix || '',
        printerPaperWidthMm: String(branch.printerPaperWidthMm || 80),
        phone: branch.phone || '',
        email: branch.email || '',
        password: '',
        managerName: branch.managerName || '',
        address: branch.address || '',
      });
    }
  }, [detailQuery.data]);

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      isEdit ? apiClient.patch(`/branches/${id}`, payload) : apiClient.post('/branches', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['branches'] });
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
      navigate('/branches');
    },
    onError: (err) => setErrorMsg(err?.message || 'Could not save branch'),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedEmail = form.email.trim().toLowerCase();
    const trimmedPassword = form.password.trim();

    if (!isEdit && trimmedPassword && !trimmedEmail) {
      setErrorMsg('Branch email is required when setting a password.');
      return;
    }
    if (trimmedPassword && trimmedPassword.length < 8) {
      setErrorMsg('Password must be at least 8 characters.');
      return;
    }
    if (trimmedPassword && !trimmedEmail) {
      setErrorMsg('Branch email is required when setting a password.');
      return;
    }

    saveMutation.mutate({
      name: form.name.trim(),
      code: form.code.trim().toUpperCase(),
      type: form.type,
      gstin: form.gstin.trim().toUpperCase(),
      invoicePrefix: form.invoicePrefix.trim().toUpperCase(),
      printerPaperWidthMm: Number(form.printerPaperWidthMm) === 58 ? 58 : 80,
      phone: form.phone.trim(),
      email: trimmedEmail,
      ...(trimmedPassword ? { password: trimmedPassword } : {}),
      managerName: form.managerName.trim(),
      address: form.address.trim(),
    });
  };

  return (
    <DashboardLayout
      title={isEdit ? 'Edit Branch' : 'Add Branch'}
      actions={
        <button
          type="submit"
          form="branch-form"
          disabled={saveMutation.isPending || (isEdit && detailQuery.isLoading)}
          className="btn btn-primary"
        >
          <Save size={18} strokeWidth={1.75} />
          <span>{saveMutation.isPending ? 'Saving...' : 'Save Branch'}</span>
        </button>
      }
    >
      <div className="mb-4">
        <Link to="/branches" className="btn">
          <ArrowLeft size={18} strokeWidth={1.75} />
          <span>Back to Branches</span>
        </Link>
      </div>

      {isEdit && detailQuery.isLoading ? (
        <SkeletonTable rows={6} cols={2} />
      ) : isEdit && detailQuery.isError ? (
        <ErrorState
          title="Could not load branch"
          message={detailQuery.error?.message}
          onRetry={() => detailQuery.refetch()}
        />
      ) : (
        <form id="branch-form" onSubmit={handleSubmit} className="space-y-6">
          {errorMsg && (
            <div className="card border-[var(--danger)]/40 text-sm text-[var(--danger)]">
              {errorMsg}
            </div>
          )}

          <div className="card space-y-4">
            <h2 className="h3">Branch Details</h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium">Branch Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="RS Puram Store"
                  className="input"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium">Branch Code *</label>
                <input
                  required
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                  placeholder="BR2"
                  className="input"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium">Type</label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="input"
                >
                  <option value="retail">Retail Store</option>
                  <option value="warehouse">Warehouse</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium">Phone</label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="9876543210"
                  className="input"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium">Manager Name</label>
                <input
                  value={form.managerName}
                  onChange={(e) => setForm({ ...form, managerName: e.target.value })}
                  placeholder="Branch manager name"
                  className="input"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium">Address</label>
                <input
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Street, Area, City"
                  className="input"
                />
              </div>
            </div>
          </div>

          <div className="card space-y-4">
            <h2 className="h3">GST &amp; Receipt Settings</h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-sm font-medium">Branch GSTIN</label>
                <input
                  maxLength={15}
                  value={form.gstin}
                  onChange={(e) => setForm({ ...form, gstin: e.target.value })}
                  placeholder="33ABCDE1234F1Z5"
                  className="input"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium">Invoice Prefix</label>
                <input
                  maxLength={8}
                  value={form.invoicePrefix}
                  onChange={(e) => setForm({ ...form, invoicePrefix: e.target.value })}
                  placeholder="GS2"
                  className="input"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium">Printer Size</label>
                <select
                  value={form.printerPaperWidthMm}
                  onChange={(e) => setForm({ ...form, printerPaperWidthMm: e.target.value })}
                  className="input"
                >
                  <option value="80">80mm Thermal</option>
                  <option value="58">58mm Thermal</option>
                </select>
              </div>
            </div>
          </div>

          <div className="card space-y-4">
            <div>
              <h2 className="h3">Branch Mail &amp; Login Password</h2>
              <p className="caption mt-1">
                {isEdit
                  ? 'Update the branch email or enter a new password (min 8 chars) to reset/create its branch manager login.'
                  : 'Provide a branch email and password (min 8 chars) to create a Branch Manager login for this branch.'}
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  Branch Mail {!isEdit ? '*' : ''}
                </label>
                <input
                  type="email"
                  required={!isEdit}
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="branch2@garmentsuite.in"
                  className="input"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  Password {!isEdit ? '*' : '(optional)'}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required={!isEdit}
                    minLength={form.password ? 8 : undefined}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder={isEdit ? 'Leave blank to keep existing' : 'Minimum 8 characters'}
                    className="input pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[var(--muted)] hover:text-[var(--text)]"
                  >
                    {showPassword ? (
                      <EyeOff size={18} strokeWidth={1.75} />
                    ) : (
                      <Eye size={18} strokeWidth={1.75} />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Link to="/branches" className="btn">
              Cancel
            </Link>
            <button type="submit" disabled={saveMutation.isPending} className="btn btn-primary">
              <Save size={18} strokeWidth={1.75} />
              <span>{saveMutation.isPending ? 'Saving...' : 'Save Branch'}</span>
            </button>
          </div>
        </form>
      )}
    </DashboardLayout>
  );
}
