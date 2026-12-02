'use client';

import React, { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { AlertTriangle } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { Role } from '@/types';

interface AdminShellProps {
  children: React.ReactNode;
  role: Role;
  userName: string;
  unreadCount: number;
  isMockMode: boolean;
}

const SIDEBAR_STORAGE_KEY = 'ohcc_admin_sidebar_collapsed';

export function AdminShell({
  children,
  role,
  userName,
  unreadCount,
  isMockMode,
}: AdminShellProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Restore saved collapsed state (default expanded on desktop, collapsed on tablet if unset)
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);
      if (saved === 'true') {
        setCollapsed(true);
        return;
      }
      if (saved === 'false') {
        setCollapsed(false);
        return;
      }
    } catch {
      // Ignore storage errors
    }

    if (window.innerWidth >= 768 && window.innerWidth < 1024) {
      setCollapsed(true);
    } else {
      setCollapsed(false);
    }
  }, []);

  function handleToggleCollapse() {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }

  if (pathname === '/admin/login' || pathname === '/admin/reset-password') {
    return (
      <div className="admin-theme min-h-screen bg-[var(--a-bg)] text-[var(--a-ink)] flex flex-col">
        {children}
      </div>
    );
  }

  return (
    <div className="admin-theme min-h-screen flex bg-[var(--a-bg)] text-[var(--a-ink)]">
      <Sidebar
        role={role}
        userName={userName}
        unreadCount={unreadCount}
        collapsed={collapsed}
        onToggleCollapse={handleToggleCollapse}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          role={role}
          userName={userName}
          unreadCount={unreadCount}
          collapsed={collapsed}
          onToggleCollapse={handleToggleCollapse}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />

        {isMockMode && (
          <div
            className="bg-[var(--a-amber-soft)] border-b border-[var(--a-amber)]/30 px-4 sm:px-6 lg:px-8 py-2 text-[12px] font-medium text-[var(--a-amber-text)] flex items-center gap-2"
            role="status"
          >
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>
              Preview Mode (Mock Data) — changes are not persisted until live Supabase keys are connected.
            </span>
          </div>
        )}

        <main className="flex-1 w-full max-w-[1280px] mx-auto p-4 sm:p-6 lg:p-8 admin-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
}
