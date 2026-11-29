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

  // Default to collapsed icon rail on tablet widths (768px - 1023px)
  useEffect(() => {
    const syncWidth = () => {
      if (window.innerWidth >= 768 && window.innerWidth < 1024) {
        setCollapsed(true);
      } else if (window.innerWidth >= 1024) {
        setCollapsed(false);
      }
    };
    syncWidth();
    window.addEventListener('resize', syncWidth);
    return () => window.removeEventListener('resize', syncWidth);
  }, []);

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
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          role={role}
          userName={userName}
          unreadCount={unreadCount}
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
