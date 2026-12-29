import React, { useState } from 'react';
import Sidebar from '@/shared/layouts/Sidebar.jsx';
import Topbar from '@/shared/layouts/Topbar.jsx';

export default function DashboardLayout({ children, title, actions }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <Sidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

      <div className="md:pl-64">
        <Topbar
          title={title}
          actions={actions}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />
        <main className="mx-auto max-w-7xl p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
