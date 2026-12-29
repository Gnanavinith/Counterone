import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from '@/shared/layouts/Sidebar.jsx';
import Topbar from '@/shared/layouts/Topbar.jsx';

export default function DashboardLayout({ children, title, actions }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <Sidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

      <div className="md:pl-64">
        <Topbar
          title={title}
          actions={actions}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />
        <main key={pathname} className="mx-auto max-w-7xl p-4 md:p-6 page-enter">
          {children}
        </main>
      </div>
    </div>
  );
}
