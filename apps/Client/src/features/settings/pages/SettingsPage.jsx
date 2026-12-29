import React, { useEffect, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { KeyRound, Plus, Save, Settings as SettingsIcon, Trash2, Users, X } from 'lucide-react';
import DashboardLayout from '@/shared/layouts/DashboardLayout.jsx';
import { apiClient } from '@/shared/services/axios.js';
import { fromPaise, toPaise } from '@/shared/utils/format.js';
import { PERMISSIONS, ROLE_LABELS, ROLES, hasPermission } from '@/shared/constants/rbac.js';
import { queryClient } from '@/shared/services/queryClient.js';
import { useAuthStore } from '@/shared/stores/authStore.js';
import { ErrorState, SkeletonTable } from '@/shared/components/StateViews.jsx';

const BUSINESS_TYPES = [
  { value: 'garments', label: 'Garments & Footwear' },
  { value: 'general', label: 'General & Hardware Retail' },
  { value: 'grocery', label: 'Grocery' },
  { value: 'pharmacy', label: 'Pharmacy' },
  { value: 'electronics', label: 'Electronics & Mobile' },
  { value: 'restaurant', label: 'Restaurant' },
];

export default function SettingsPage() {
  const user = useAuthStore((s) => s.user);
  const setUserContext = useAuthStore((s) => s.setUserContext);
  const branches = useAuthStore((s) => s.branches);
  const canManageUsers = hasPermission(user?.role, PERMISSIONS.EMPLOYEE_MANAGE);

  const [tab, setTab] = useState('shop');
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [bizForm, setBizForm] = useState({
    name: '',
    tradeName: '',
    businessType: 'garments',
    gstin: '',
    phone: '',
    email: '',
    address: '',
    state: '',
    pinCode: '',
  });

  const [settingsForm, setSettingsForm] = useState({
    invoicePrefix: 'GS',
    defaultGstRatePercent: '5',
    isTaxInclusive: true,
    allowNegativeStock: false,
    printerPaperWidthMm: '80',
    invoiceFooterGreeting: '',
    invoiceTerms: '',
  });
  const [gstRules, setGstRules] = useState([]);

  const [userModalOpen, setUserModalOpen] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: ROLES.CASHIER,
    branchIds: [],
  });
  const [resetTarget, setResetTarget] = useState(null);
  const [resetPasswordVal, setResetPasswordVal] = useState('');

  const businessQuery = useQuery({
    queryKey: ['business', 'me'],
    queryFn: () => apiClient.get('/businesses/me'),
  });

  const settingsQuery = useQuery({
    queryKey: ['settings'],
    queryFn: () => apiClient.get('/settings'),
  });

  const categoriesQuery = useQuery({
    queryKey: ['products', 'categories'],
    queryFn: () => apiClient.get('/products/categories'),
  });

  const employeesQuery = useQuery({
    queryKey: ['employees'],
    queryFn: () => apiClient.get('/employees'),
    enabled: tab === 'users' && canManageUsers,
  });

  useEffect(() => {
    const b = businessQuery.data?.data?.business;
    if (b) {
      setBizForm({
        name: b.name || '',
        tradeName: b.tradeName || '',
        businessType: b.businessType || 'garments',
        gstin: b.gstin || '',
        phone: b.phone || '',
        email: b.email || '',
        address: b.address || '',
        state: b.state || '',
        pinCode: b.pinCode || '',
      });
    }
  }, [businessQuery.data]);

  useEffect(() => {
    const s = settingsQuery.data?.data?.settings;
    if (s) {
      setSettingsForm({
        invoicePrefix: s.invoicePrefix || 'GS',
        defaultGstRatePercent: String(s.defaultGstRatePercent ?? 5),
        isTaxInclusive: s.isTaxInclusive ?? true,
        allowNegativeStock: s.allowNegativeStock ?? false,
        printerPaperWidthMm: String(s.printerPaperWidthMm || 80),
        invoiceFooterGreeting: s.invoiceFooterGreeting || '',
        invoiceTerms: s.invoiceTerms || '',
      });
      setGstRules(
        (s.gstRules || []).map((r) => ({
          categoryId: r.categoryId || '',
          hsnCode: r.hsnCode || '*',
          minRupees: fromPaise(r.minPaise || 0),
          maxRupees: r.maxPaise !== null && r.maxPaise !== undefined ? fromPaise(r.maxPaise) : '',
          gstRatePercent: String(r.gstRatePercent ?? 5),
        }))
      );
    }
  }, [settingsQuery.data]);

  const saveBusinessMutation = useMutation({
    mutationFn: (payload) => apiClient.patch('/businesses/me', payload),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['business', 'me'] });
      if (res.data?.business) {
        setUserContext({ user, business: res.data.business, branches });
      }
      setNotice('Shop details saved.');
      setErrorMsg('');
    },
    onError: (err) => setErrorMsg(err?.message || 'Could not update shop details'),
  });

  const saveSettingsMutation = useMutation({
    mutationFn: (payload) => apiClient.patch('/settings', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      setNotice('Billing & GST settings saved.');
      setErrorMsg('');
    },
    onError: (err) => setErrorMsg(err?.message || 'Could not update settings'),
  });

  const createEmployeeMutation = useMutation({
    mutationFn: (payload) => apiClient.post('/employees', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      setUserModalOpen(false);
      setNewUser({ name: '', email: '', phone: '', password: '', role: ROLES.CASHIER, branchIds: [] });
      setErrorMsg('');
    },
    onError: (err) => setErrorMsg(err?.message || 'Could not create user'),
  });

  const toggleEmployeeMutation = useMutation({
    mutationFn: ({ id, isActive }) => apiClient.patch(`/employees/${id}`, { isActive }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['employees'] }),
    onError: (err) => setErrorMsg(err?.message || 'Could not update user'),
  });

  const resetPasswordMutation = useMutation({
    mutationFn: ({ id, newPassword }) =>
      apiClient.post(`/employees/${id}/reset-password`, { newPassword }),
    onSuccess: () => {
      setResetTarget(null);
      setResetPasswordVal('');
      setNotice('Password reset successfully.');
    },
    onError: (err) => setErrorMsg(err?.message || 'Could not reset password'),
  });

  const handleSaveShopAndBilling = (e) => {
    e.preventDefault();
    setNotice('');
    setErrorMsg('');

    saveBusinessMutation.mutate(bizForm);
    saveSettingsMutation.mutate({
      invoicePrefix: settingsForm.invoicePrefix.trim().toUpperCase(),
      defaultGstRatePercent: Number(settingsForm.defaultGstRatePercent) || 5,
      isTaxInclusive: settingsForm.isTaxInclusive,
      allowNegativeStock: settingsForm.allowNegativeStock,
      printerPaperWidthMm: Number(settingsForm.printerPaperWidthMm) === 58 ? 58 : 80,
      invoiceFooterGreeting: settingsForm.invoiceFooterGreeting,
      invoiceTerms: settingsForm.invoiceTerms,
      gstRules: gstRules.map((r) => ({
        categoryId: r.categoryId || '',
        hsnCode: r.hsnCode.trim() || '*',
        minPaise: toPaise(r.minRupees || 0),
        maxPaise: r.maxRupees === '' ? null : toPaise(r.maxRupees),
        gstRatePercent: Number(r.gstRatePercent) || 0,
      })),
    });
  };

  const employees = employeesQuery.data?.data?.employees || [];

  return (
    <DashboardLayout title="Settings">
      {canManageUsers && (
        <div className="mb-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('shop')}
            className={`btn ${tab === 'shop' ? 'btn-primary' : ''}`}
          >
            <SettingsIcon size={18} strokeWidth={1.75} />
            <span>Shop &amp; GST</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('users')}
            className={`btn ${tab === 'users' ? 'btn-primary' : ''}`}
          >
            <Users size={18} strokeWidth={1.75} />
            <span>Users</span>
          </button>
        </div>
      )}
      {notice && (
        <div className="card mb-4 border-[var(--success)]/40 text-sm text-[var(--success)]">
          {notice}
        </div>
      )}
      {errorMsg && (
        <div className="card mb-4 border-[var(--danger)]/40 text-sm text-[var(--danger)]">
          {errorMsg}
        </div>
      )}

      {tab === 'shop' ? (
        businessQuery.isLoading || settingsQuery.isLoading ? (
          <SkeletonTable rows={6} cols={2} />
        ) : businessQuery.isError || settingsQuery.isError ? (
          <ErrorState
            title="Could not load settings"
            message={businessQuery.error?.message || settingsQuery.error?.message}
            onRetry={() => {
              businessQuery.refetch();
              settingsQuery.refetch();
            }}
          />
        ) : (
          <form onSubmit={handleSaveShopAndBilling} className="space-y-6">
            <div className="card space-y-4">
              <h2 className="h3">Shop Details &amp; Business Type</h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <label className="mb-1 block text-sm font-medium">Business Name *</label>
                  <input
                    required
                    value={bizForm.name}
                    onChange={(e) => setBizForm({ ...bizForm, name: e.target.value })}
                    className="input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Trade Name</label>
                  <input
                    value={bizForm.tradeName}
                    onChange={(e) => setBizForm({ ...bizForm, tradeName: e.target.value })}
                    className="input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Business Type</label>
                  <select
                    value={bizForm.businessType}
                    onChange={(e) => setBizForm({ ...bizForm, businessType: e.target.value })}
                    className="input"
                  >
                    {BUSINESS_TYPES.map((bt) => (
                      <option key={bt.value} value={bt.value}>
                        {bt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">GSTIN</label>
                  <input
                    value={bizForm.gstin}
                    onChange={(e) => setBizForm({ ...bizForm, gstin: e.target.value.toUpperCase() })}
                    maxLength={15}
                    className="input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Phone</label>
                  <input
                    value={bizForm.phone}
                    onChange={(e) => setBizForm({ ...bizForm, phone: e.target.value })}
                    className="input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Email</label>
                  <input
                    type="email"
                    value={bizForm.email}
                    onChange={(e) => setBizForm({ ...bizForm, email: e.target.value })}
                    className="input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">State &amp; PIN</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      value={bizForm.state}
                      onChange={(e) => setBizForm({ ...bizForm, state: e.target.value })}
                      placeholder="Tamil Nadu"
                      className="input"
                    />
                    <input
                      value={bizForm.pinCode}
                      onChange={(e) => setBizForm({ ...bizForm, pinCode: e.target.value })}
                      placeholder="641001"
                      className="input"
                    />
                  </div>
                </div>
                <div className="md:col-span-2">
                  <label className="mb-1 block text-sm font-medium">Address</label>
                  <input
                    value={bizForm.address}
                    onChange={(e) => setBizForm({ ...bizForm, address: e.target.value })}
                    className="input"
                  />
                </div>
              </div>
            </div>

            <div className="card space-y-4">
              <h2 className="h3">Invoice &amp; Printer</h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                <div>
                  <label className="mb-1 block text-sm font-medium">Default Prefix</label>
                  <input
                    required
                    maxLength={8}
                    value={settingsForm.invoicePrefix}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, invoicePrefix: e.target.value })
                    }
                    className="input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Printer Size</label>
                  <select
                    value={settingsForm.printerPaperWidthMm}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, printerPaperWidthMm: e.target.value })
                    }
                    className="input"
                  >
                    <option value="80">80mm Thermal</option>
                    <option value="58">58mm Thermal</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">Fallback GST %</label>
                  <input
                    type="number"
                    min="0"
                    max="28"
                    value={settingsForm.defaultGstRatePercent}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, defaultGstRatePercent: e.target.value })
                    }
                    className="input amount"
                  />
                </div>
                <div className="flex flex-col justify-end gap-2">
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={settingsForm.isTaxInclusive}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, isTaxInclusive: e.target.checked })
                      }
                    />
                    <span>Prices include GST</span>
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={settingsForm.allowNegativeStock}
                      onChange={(e) =>
                        setSettingsForm({
                          ...settingsForm,
                          allowNegativeStock: e.target.checked,
                        })
                      }
                    />
                    <span>Allow negative stock</span>
                  </label>
                </div>
                <div className="md:col-span-2">
                  <label className="mb-1 block text-sm font-medium">Receipt Greeting</label>
                  <input
                    value={settingsForm.invoiceFooterGreeting}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        invoiceFooterGreeting: e.target.value,
                      })
                    }
                    className="input"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="mb-1 block text-sm font-medium">Exchange / Terms</label>
                  <input
                    value={settingsForm.invoiceTerms}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, invoiceTerms: e.target.value })
                    }
                    className="input"
                  />
                </div>
              </div>
            </div>

            <div className="card space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="h3">GST Rules by Category, HSN &amp; Price Slab</h2>
                  <p className="caption">
                    Applied at billing on actual net sale value per piece (e.g. apparel up to
                    ₹2,500 = 5%, above = 18%). Use <code>*</code> for any HSN.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setGstRules((prev) => [
                        ...prev,
                        { categoryId: '', hsnCode: '*', minRupees: '0', maxRupees: '2500.00', gstRatePercent: '5' },
                        { categoryId: '', hsnCode: '*', minRupees: '2500.01', maxRupees: '', gstRatePercent: '18' },
                      ])
                    }
                    className="btn"
                  >
                    <Plus size={18} strokeWidth={1.75} />
                    <span>Apparel ₹2,500 Preset</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setGstRules((prev) => [
                        ...prev,
                        { categoryId: '', hsnCode: '*', minRupees: '0', maxRupees: '', gstRatePercent: '5' },
                      ])
                    }
                    className="btn"
                  >
                    <Plus size={18} strokeWidth={1.75} />
                    <span>Add Slab</span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Category</th>
                      <th>HSN Code</th>
                      <th className="amount">Min Price (₹)</th>
                      <th className="amount">Max Price (₹)</th>
                      <th className="amount">GST %</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {gstRules.map((rule, idx) => (
                      <tr key={idx}>
                        <td>
                          <select
                            value={rule.categoryId || ''}
                            onChange={(e) =>
                              setGstRules((prev) =>
                                prev.map((r, i) =>
                                  i === idx ? { ...r, categoryId: e.target.value } : r
                                )
                              )
                            }
                            className="input min-w-[140px]"
                          >
                            <option value="">All Categories</option>
                            {(categoriesQuery.data?.data?.categories || []).map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <input
                            value={rule.hsnCode}
                            onChange={(e) =>
                              setGstRules((prev) =>
                                prev.map((r, i) =>
                                  i === idx ? { ...r, hsnCode: e.target.value } : r
                                )
                              )
                            }
                            className="input"
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={rule.minRupees}
                            onChange={(e) =>
                              setGstRules((prev) =>
                                prev.map((r, i) =>
                                  i === idx ? { ...r, minRupees: e.target.value } : r
                                )
                              )
                            }
                            className="input amount"
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={rule.maxRupees}
                            placeholder="No limit"
                            onChange={(e) =>
                              setGstRules((prev) =>
                                prev.map((r, i) =>
                                  i === idx ? { ...r, maxRupees: e.target.value } : r
                                )
                              )
                            }
                            className="input amount"
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            min="0"
                            max="28"
                            value={rule.gstRatePercent}
                            onChange={(e) =>
                              setGstRules((prev) =>
                                prev.map((r, i) =>
                                  i === idx ? { ...r, gstRatePercent: e.target.value } : r
                                )
                              )
                            }
                            className="input amount"
                          />
                        </td>
                        <td className="text-right">
                          <button
                            type="button"
                            onClick={() =>
                              setGstRules((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="btn btn-danger"
                          >
                            <Trash2 size={18} strokeWidth={1.75} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saveBusinessMutation.isPending || saveSettingsMutation.isPending}
                className="btn btn-primary"
              >
                <Save size={18} strokeWidth={1.75} />
                <span>
                  {saveBusinessMutation.isPending || saveSettingsMutation.isPending
                    ? 'Saving...'
                    : 'Save Settings'}
                </span>
              </button>
            </div>
          </form>
        )
      ) : (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setNewUser({
                  name: '',
                  email: '',
                  phone: '',
                  password: '',
                  role: ROLES.CASHIER,
                  branchIds: branches.map((b) => b.id),
                });
                setUserModalOpen(true);
              }}
              className="btn btn-primary"
            >
              <Plus size={18} strokeWidth={1.75} />
              <span>Add User</span>
            </button>
          </div>

          {employeesQuery.isLoading ? (
            <SkeletonTable rows={5} cols={5} />
          ) : employeesQuery.isError ? (
            <ErrorState
              title="Could not load users"
              message={employeesQuery.error?.message}
              onRetry={() => employeesQuery.refetch()}
            />
          ) : (
            <div className="card overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Branches</th>
                    <th>Status</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map((emp) => (
                    <tr key={emp.id}>
                      <td className="font-medium">{emp.name}</td>
                      <td className="caption">{emp.email}</td>
                      <td>
                        <span className="badge">{ROLE_LABELS[emp.role] || emp.role}</span>
                      </td>
                      <td className="caption">
                        {(emp.branchIds || []).map((b) => b.name || b.code || b).join(', ') || 'All'}
                      </td>
                      <td>{emp.isActive ? 'Active' : 'Disabled'}</td>
                      <td className="text-right">
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setResetTarget(emp);
                              setResetPasswordVal('');
                            }}
                            className="btn"
                          >
                            <KeyRound size={18} strokeWidth={1.75} />
                            <span>Reset Password</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              toggleEmployeeMutation.mutate({
                                id: emp.id,
                                isActive: !emp.isActive,
                              })
                            }
                            className="btn"
                          >
                            {emp.isActive ? 'Disable' : 'Enable'}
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
      )}

      {userModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              createEmployeeMutation.mutate(newUser);
            }}
            className="card w-full max-w-md space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h2 className="h2">Add Staff User</h2>
              <button
                type="button"
                onClick={() => setUserModalOpen(false)}
                aria-label="Close"
                className="btn"
              >
                <X size={18} strokeWidth={1.75} />
              </button>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Name *</label>
              <input
                required
                value={newUser.name}
                onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                className="input"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Email *</label>
              <input
                type="email"
                required
                value={newUser.email}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                className="input"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Password (min 8 chars) *</label>
              <input
                type="password"
                required
                minLength={8}
                value={newUser.password}
                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                className="input"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Role *</label>
              <select
                value={newUser.role}
                onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                className="input"
              >
                {Object.entries(ROLE_LABELS).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            {branches.length > 0 && (
              <div>
                <div className="mb-1 text-sm font-medium">Assigned Branches</div>
                <div className="flex flex-wrap gap-2">
                  {branches.map((b) => {
                    const checked = newUser.branchIds.includes(b.id);
                    return (
                      <label key={b.id} className="flex items-center gap-1.5 text-sm">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setNewUser((prev) => ({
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
              <button type="button" onClick={() => setUserModalOpen(false)} className="btn">
                Cancel
              </button>
              <button
                type="submit"
                disabled={createEmployeeMutation.isPending}
                className="btn btn-primary"
              >
                {createEmployeeMutation.isPending ? 'Creating...' : 'Create User'}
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
            <h2 className="h2">Reset Password — {resetTarget.name}</h2>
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
