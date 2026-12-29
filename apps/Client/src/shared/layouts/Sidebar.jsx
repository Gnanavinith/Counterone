import React, { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronRight, LogOut, X } from 'lucide-react';
import { NAV_STRUCTURE, ROLE_LABELS, hasPermission } from '@/shared/constants/rbac.js';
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

  const visibleStructure = NAV_STRUCTURE.reduce((acc, entry) => {
    if (entry.type === 'link') {
      if (hasPermission(user?.role, entry.permission)) acc.push(entry);
    } else if (entry.type === 'group') {
      const allowedChildren = entry.children.filter((c) => hasPermission(user?.role, c.permission));
      if (allowedChildren.length > 0) {
        acc.push({ ...entry, children: allowedChildren });
      }
    }
    return acc;
  }, []);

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
      for (const entry of NAV_STRUCTURE) {
        if (entry.type === 'group') {
          if (entry.children.some((c) => isChildActive(location.pathname, c))) {
            next[entry.key] = true;
          }
        }
      }
      return next;
    });
  }, [location.pathname]);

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

  return (
    <>
      <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-3.5">
        <div className="min-w-0">
          <BrandLogo />
          <div className="caption mt-1 truncate">
            {business?.tradeName || business?.name || 'Retail & Wholesale'} ·{' '}
            {ROLE_LABELS[user?.role] || 'Staff'}
          </div>
        </div>
        {onNavigate && (
          <button
            type="button"
            onClick={onNavigate}
            aria-label="Close menu"
            className="btn md:hidden"
          >
            <X size={18} strokeWidth={1.75} />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Primary navigation">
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
                  hasActiveChild ? 'font-semibold text-[var(--text)]' : ''
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon size={18} strokeWidth={1.75} />
                  <span>{entry.label}</span>
                </span>
                {isOpen ? (
                  <ChevronDown size={18} strokeWidth={1.75} />
                ) : (
                  <ChevronRight size={18} strokeWidth={1.75} />
                )}
              </button>

              {isOpen && (
                <div className="ml-6 space-y-0.5 border-l border-[var(--border)] pl-2">
                  {entry.children.map((child) => {
                    const active = isChildActive(location.pathname, child);
                    return (
                      <NavLink
                        key={child.to}
                        to={child.to}
                        end={Boolean(child.end)}
                        onClick={onNavigate}
                        className={() => `nav-item text-sm ${active ? 'active' : ''}`}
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

      <div className="border-t border-[var(--border)] p-3">
        <div className="mb-2 px-3">
          <div className="truncate text-sm font-semibold">{user?.name || 'User'}</div>
          <div className="caption truncate">{user?.email}</div>
        </div>
        <button type="button" onClick={handleLogout} className="btn w-full justify-start">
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
            className="fixed inset-0 bg-black/50"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 flex w-72 max-w-[85vw] flex-col border-r border-[var(--border)] bg-[var(--surface)]">
            <SidebarContent onNavigate={onCloseMobile} />
          </aside>
        </div>
      )}
    </>
  );
}
