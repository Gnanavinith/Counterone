import React from 'react';
import { Menu, Store } from 'lucide-react';
import { useAuthStore } from '@/shared/stores/authStore.js';
import { useBranchStore } from '@/shared/stores/branchStore.js';
import NotificationBell from '@/features/notifications/components/NotificationBell.jsx';

export default function Topbar({ title = 'CounterOne', actions, onOpenMobileMenu }) {
  const branches = useAuthStore((s) => s.branches);
  const selectedBranchId = useBranchStore((s) => s.selectedBranchId);
  const setSelectedBranchId = useBranchStore((s) => s.setSelectedBranchId);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface)] px-4 md:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="btn shrink-0 px-2.5 md:hidden"
        >
          <Menu size={18} strokeWidth={1.75} />
        </button>
        <h1 className="h2 truncate">{title}</h1>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {branches.length > 0 && (
          <label className="hidden items-center gap-2 sm:flex">
            <Store size={18} strokeWidth={1.75} className="text-[var(--muted)]" />
            <select
              aria-label="Active branch"
              value={selectedBranchId}
              onChange={(e) => setSelectedBranchId(e.target.value)}
              className="input h-11 w-44"
            >
              <option value="">All Branches</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>
        )}

        <NotificationBell />

        {actions}
      </div>
    </header>
  );
}
