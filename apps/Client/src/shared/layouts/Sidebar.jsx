import React, { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronRight, LogOut, X } from 'lucide-react';
import { ROLE_LABELS } from '@/shared/constants/rbac.js';
import { useRoleNav } from '@/shared/hooks/useRoleNav.jsx';
import { useAuthStore } from '@/shared/stores/authStore.js';
import { authApi } from '@/features/auth/services/authApi.js';
import { queryClient } from '@/shared/services/queryClient.js';
import BrandLogo from '@/shared/components/BrandLogo.jsx';

function isChildActive(pathname, child) {
  if (child.end) {
    return pathname === child.to || (child.to === '/staff' && /^\/staff\/[^/]+$/.test(pathname) && pathname !== '/staff/roles');
  }
  return pathname === child.to || pathname.startsWith(`${child.to}/`);
}

function SidebarContent({ onNavigate }) {
  const location = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const business = useAuthStore((s) => s.business);
  const refreshToken = useAuthStore((s) => s.refreshToken);
  const clearSession = useAuthStore((s) => s.clearSession);

  const visibleStructure = useRoleNav();

  const [openGroups, setOpenGroups] = useState(() => {
    const init = {};
    for (const entry of visibleStructure) {
      if (entry.type === 'group') {
        init[entry.key] = entry.children.some((c) => isChildActive(location.pathname, c));
      }
    }
    return init;
  });

  // Automatically expand the active group when route changes
  useEffect(() => {
    setOpenGroups((prev) => {
      const next = { ...prev };
      for (const entry of visibleStructure) {
        if (entry.type === 'group') {
          if (entry.children.some((c) => isChildActive(location.pathname, c))) {
            next[entry.key] = true;
          }
        }
      }
      return next;
    });
  }, [location.pathname, visibleStructure]);

  const toggleGroup = (key) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleLogout = async () => {
    try {
      await authApi.logout(refreshToken);
    } catch {
      // Ignore logout network error
    } finally {
      clearSession();
      queryClient.clear();
      onNavigate?.();
      navigate('/login', { replace: true });
    }
  };

  const initials = (user?.name || 'U')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  return (
    <>
      <div className="flex min-h-16 items-center justify-between gap-2 border-b border-[var(--border)] px-4 py-3">
        <div className="min-w-0">
          <BrandLogo />
          <div className="caption mt-1 truncate">
            {business?.tradeName || business?.name || 'Retail & Wholesale'}
          </div>
        </div>
        {onNavigate && (
          <button
            type="button"
            onClick={onNavigate}
            aria-label="Close menu"
            className="btn shrink-0 px-2.5 md:hidden"
          >
            <X size={18} strokeWidth={1.75} />
          </button>
        )}
      </div>

      <nav
        className="sidebar-scroll flex-1 space-y-1 overflow-y-auto px-3 py-3"
        aria-label="Primary navigation"
      >
        <div className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
          Menu
        </div>
        {visibleStructure.map((entry) => {
          const Icon = entry.icon;
          if (entry.type === 'link') {
            return (
              <NavLink
                key={entry.to}
                to={entry.to}
                onClick={onNavigate}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} strokeWidth={1.75} />
                <span>{entry.label}</span>
              </NavLink>
            );
          }

          const isOpen = Boolean(openGroups[entry.key]);
          const hasActiveChild = entry.children.some((c) => isChildActive(location.pathname, c));

          return (
            <div key={entry.key} className="space-y-0.5">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggleGroup(entry.key)}
                className={`nav-item w-full justify-between ${
                  hasActiveChild ? 'bg-[var(--primary)]/6 font-semibold text-[var(--text)]' : ''
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon size={18} strokeWidth={1.75} />
                  <span>{entry.label}</span>
                </span>
                {isOpen ? (
                  <ChevronDown size={16} strokeWidth={1.75} className="text-[var(--muted)]" />
                ) : (
                  <ChevronRight size={16} strokeWidth={1.75} className="text-[var(--muted)]" />
                )}
              </button>

              {isOpen && (
                <div className="submenu-enter ml-5 space-y-0.5 border-l-2 border-[var(--border)] pl-2.5">
                  {entry.children.map((child) => {
                    const active = isChildActive(location.pathname, child);
                    return (
                      <NavLink
                        key={child.to}
                        to={child.to}
                        end={Boolean(child.end)}
                        onClick={onNavigate}
                        className={() => `nav-item min-h-[38px] text-sm ${active ? 'active' : ''}`}
                      >
                        <span>{child.label}</span>
                      </NavLink>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="border-t border-[var(--border)] bg-[var(--bg)]/50 p-3 space-y-2.5">
        <div className="flex items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--primary)]/12 text-xs font-bold text-[var(--primary)]">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-1.5">
              <span className="truncate text-sm font-semibold">{user?.name || 'User'}</span>
              <span className="badge shrink-0 text-[var(--primary)]">
                {ROLE_LABELS[user?.role] || 'Staff'}
              </span>
            </div>
            <div className="caption truncate">{user?.email}</div>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="btn w-full justify-start hover:border-[var(--danger)] hover:text-[var(--danger)]"
        >
          <LogOut size={18} strokeWidth={1.75} />
          <span>Sign out</span>
        </button>
      </div>
    </>
  );
}

export default function Sidebar({ mobileOpen = false, onCloseMobile }) {
  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-[var(--border)] bg-[var(--surface)] md:flex">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div
            className="backdrop-enter fixed inset-0 bg-black/50"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="drawer-enter relative z-50 flex w-72 max-w-[85vw] flex-col border-r border-[var(--border)] bg-[var(--surface)]">
            <SidebarContent onNavigate={onCloseMobile} />
          </aside>
        </div>
      )}
    </>
  );
}
