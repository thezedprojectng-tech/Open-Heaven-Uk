'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Search,
  ExternalLink,
  Bell,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronDown,
  LogOut,
  KeyRound,
  ArrowRight,
  X,
} from 'lucide-react';
import { ADMIN_NAV_GROUPS } from './Sidebar';
import { logoutAction } from '@/lib/actions/auth';
import { Role } from '@/types';

interface TopBarProps {
  role: Role;
  userName: string;
  unreadCount: number;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onOpenMobileMenu: () => void;
}

const PAGE_META: Record<string, { section: string; title: string }> = {
  '/admin': { section: 'Overview', title: 'Dashboard' },
  '/admin/submissions': { section: 'Overview', title: 'Submissions' },
  '/admin/events': { section: 'Content', title: 'Events' },
  '/admin/ministries': { section: 'Content', title: 'Ministries' },
  '/admin/home-groups': { section: 'Content', title: 'Home Groups' },
  '/admin/sermons': { section: 'Content', title: 'Sermons' },
  '/admin/young-saints': { section: 'Content', title: 'Young Saints' },
  '/admin/leaders': { section: 'Content', title: 'Leaders & Team' },
  '/admin/pages': { section: 'Content', title: 'Page Content' },
  '/admin/gallery': { section: 'Content', title: 'Gallery' },
  '/admin/blog': { section: 'Content', title: 'Blog' },
  '/admin/media': { section: 'Content', title: 'Media Library' },
  '/admin/settings': { section: 'Settings', title: 'Site Settings' },
  '/admin/users': { section: 'Settings', title: 'User Roles' },
  '/admin/audit-log': { section: 'Settings', title: 'Audit Log' },
  '/admin/change-password': { section: 'Account', title: 'Change Password' },
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return 'OH';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function TopBar({
  role,
  userName,
  unreadCount,
  collapsed,
  onToggleCollapse,
  onOpenMobileMenu,
}: TopBarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [commandOpen, setCommandOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const meta =
    PAGE_META[pathname] ||
    Object.entries(PAGE_META).find(([key]) => key !== '/admin' && pathname.startsWith(key))?.[1] ||
    { section: 'Admin', title: 'Staff Portal' };

  const allItems = ADMIN_NAV_GROUPS.flatMap((group) =>
    group.items
      .filter((item) => (!group.superAdminOnly && !item.superAdminOnly) || role === 'super_admin')
      .map((item) => ({ ...item, group: group.label }))
  );

  const filteredItems = allItems.filter(
    (item) =>
      item.label.toLowerCase().includes(query.toLowerCase()) ||
      item.group.toLowerCase().includes(query.toLowerCase())
  );

  // Ctrl+K / Cmd+K global command palette shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setCommandOpen(false);
        setUserMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (commandOpen) {
      setQuery('');
      setTimeout(() => searchInputRef.current?.focus(), 40);
    }
  }, [commandOpen]);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  return (
    <>
      <header className="h-16 bg-[var(--a-surface)] border-b border-[var(--a-border)] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 shrink-0 sticky top-0 z-30">
        {/* Left: Fixed Sidebar Toggle + Breadcrumb only (no duplicate big title) */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="md:hidden p-2 -ml-2 rounded-[8px] text-[var(--a-muted)] hover:text-[var(--a-ink)] hover:bg-[var(--a-bg)] transition-colors shrink-0"
            aria-label="Open navigation menu"
            title="Open navigation menu"
          >
            <PanelLeftOpen className="w-5 h-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden md:inline-flex p-2 -ml-2 rounded-[8px] text-[var(--a-muted)] hover:text-[var(--a-ink)] hover:bg-[var(--a-bg)] transition-colors shrink-0"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-pressed={collapsed}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <PanelLeftOpen className="w-5 h-5" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="w-5 h-5" aria-hidden="true" />
            )}
          </button>

          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[13px] text-[var(--a-muted)] min-w-0">
            <span className="hidden sm:inline truncate">{meta.section}</span>
            <span className="hidden sm:inline" aria-hidden="true">/</span>
            <span className="text-[var(--a-ink)] font-semibold truncate">{meta.title}</span>
          </nav>
        </div>

        {/* Right: Global Search, View Site, Bell, User Menu */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            className="h-9 px-3 rounded-[8px] border border-[var(--a-border)] bg-[var(--a-bg)] hover:bg-[var(--a-surface)] text-[13px] text-[var(--a-muted)] inline-flex items-center gap-2 transition-colors"
            aria-label="Search admin pages (Ctrl+K)"
          >
            <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden lg:inline">Search...</span>
            <kbd className="hidden lg:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono bg-[var(--a-surface)] border border-[var(--a-border)] rounded text-[var(--a-muted)]">
              Ctrl K
            </kbd>
          </button>

          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="h-9 px-3 rounded-[8px] border border-[var(--a-border)] bg-[var(--a-surface)] hover:bg-[var(--a-bg)] text-[13px] font-medium text-[var(--a-ink)] inline-flex items-center gap-1.5 transition-colors"
          >
            <span className="hidden sm:inline">View site</span>
            <ExternalLink className="w-3.5 h-3.5 text-[var(--a-muted)] shrink-0" aria-hidden="true" />
          </Link>

          <Link
            href="/admin/submissions"
            className="relative w-9 h-9 rounded-[8px] border border-[var(--a-border)] bg-[var(--a-surface)] hover:bg-[var(--a-bg)] text-[var(--a-ink)] inline-flex items-center justify-center transition-colors"
            aria-label={
              unreadCount > 0
                ? `${unreadCount} unread submissions`
                : 'Submissions notifications'
            }
          >
            <Bell className="w-4 h-4" aria-hidden="true" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--a-pink)] text-white text-[10px] font-bold flex items-center justify-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </Link>

          {/* User dropdown */}
          <div className="relative" ref={userMenuRef}>
            <button
              type="button"
              onClick={() => setUserMenuOpen((prev) => !prev)}
              className="h-9 pl-1.5 pr-2.5 rounded-[8px] border border-[var(--a-border)] bg-[var(--a-surface)] hover:bg-[var(--a-bg)] inline-flex items-center gap-2 transition-colors"
              aria-expanded={userMenuOpen}
              aria-haspopup="menu"
              aria-label="Account menu"
            >
              <span className="w-6 h-6 rounded-full bg-[var(--a-primary-soft)] text-[var(--a-primary)] text-[11px] font-bold flex items-center justify-center">
                {getInitials(userName)}
              </span>
              <span className="hidden md:inline text-[13px] font-medium text-[var(--a-ink)] max-w-[120px] truncate">
                {userName}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-[var(--a-muted)]" aria-hidden="true" />
            </button>

            {userMenuOpen && (
              <div
                className="absolute right-0 mt-2 w-56 rounded-[12px] bg-[var(--a-surface)] border border-[var(--a-border)] shadow-lg py-1.5 z-50"
                role="menu"
              >
                <div className="px-3 py-2 border-b border-[var(--a-border)]">
                  <p className="text-[13px] font-semibold text-[var(--a-ink)] truncate">{userName}</p>
                  <p className="text-[11px] text-[var(--a-muted)]">
                    {role === 'super_admin' ? 'Super Administrator' : 'Content Editor'}
                  </p>
                </div>
                <Link
                  href="/admin/change-password"
                  onClick={() => setUserMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 text-[13px] text-[var(--a-ink)] hover:bg-[var(--a-bg)]"
                  role="menuitem"
                >
                  <KeyRound className="w-4 h-4 text-[var(--a-muted)]" aria-hidden="true" />
                  <span>Change Password</span>
                </Link>
                <form action={logoutAction}>
                  <button
                    type="submit"
                    className="w-full flex items-center gap-2 px-3 py-2 text-[13px] text-[var(--a-danger-text)] hover:bg-[var(--a-danger-soft)] text-left"
                    role="menuitem"
                  >
                    <LogOut className="w-4 h-4" aria-hidden="true" />
                    <span>Sign out</span>
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Ctrl+K Command Palette Modal */}
      {commandOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Quick navigation"
        >
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={() => setCommandOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-lg rounded-[12px] bg-[var(--a-surface)] border border-[var(--a-border)] shadow-2xl overflow-hidden">
            <div className="flex items-center gap-3 px-4 h-12 border-b border-[var(--a-border)]">
              <Search className="w-4 h-4 text-[var(--a-muted)] shrink-0" aria-hidden="true" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to any admin section..."
                className="flex-1 bg-transparent text-[14px] text-[var(--a-ink)] placeholder:text-[var(--a-muted)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setCommandOpen(false)}
                className="p-1 rounded text-[var(--a-muted)] hover:text-[var(--a-ink)]"
                aria-label="Close search"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto p-2 space-y-1">
              {filteredItems.length === 0 ? (
                <p className="py-8 text-center text-[13px] text-[var(--a-muted)]">
                  No matching pages found.
                </p>
              ) : (
                filteredItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.href}
                      type="button"
                      onClick={() => {
                        setCommandOpen(false);
                        router.push(item.href);
                      }}
                      className="w-full flex items-center justify-between px-3 py-2.5 rounded-[8px] text-left hover:bg-[var(--a-bg)] transition-colors"
                    >
                      <span className="flex items-center gap-3">
                        <Icon className={`w-4 h-4 ${item.iconColor}`} aria-hidden="true" />
                        <span className="text-[14px] font-medium text-[var(--a-ink)]">
                          {item.label}
                        </span>
                      </span>
                      <span className="flex items-center gap-2 text-[11px] text-[var(--a-muted)]">
                        <span>{item.group}</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
