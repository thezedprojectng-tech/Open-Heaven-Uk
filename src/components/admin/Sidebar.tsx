'use client';

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Inbox,
  Calendar,
  Layers,
  Users2,
  Video,
  Baby,
  UserCheck,
  FileText,
  Image as ImageIcon,
  Images,
  BookOpen,
  Settings,
  ShieldAlert,
  ClipboardList,
  LogOut,
  X,
} from 'lucide-react';
import { logoutAction } from '@/lib/actions/auth';
import { Role } from '@/types';

export interface AdminNavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;
  iconColor: string;
  superAdminOnly?: boolean;
}

export interface AdminNavGroup {
  label: string;
  superAdminOnly?: boolean;
  items: AdminNavItem[];
}

export const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  {
    label: 'OVERVIEW',
    items: [
      {
        href: '/admin',
        label: 'Dashboard',
        icon: LayoutDashboard,
        iconColor: 'text-[var(--a-primary)]',
      },
      {
        href: '/admin/submissions',
        label: 'Submissions',
        icon: Inbox,
        iconColor: 'text-[var(--a-pink)]',
      },
    ],
  },
  {
    label: 'CONTENT',
    items: [
      {
        href: '/admin/events',
        label: 'Events',
        icon: Calendar,
        iconColor: 'text-[var(--a-blue)]',
      },
      {
        href: '/admin/ministries',
        label: 'Ministries',
        icon: Layers,
        iconColor: 'text-[var(--a-primary)]',
      },
      {
        href: '/admin/home-groups',
        label: 'Home Groups',
        icon: Users2,
        iconColor: 'text-[var(--a-green)]',
      },
      {
        href: '/admin/sermons',
        label: 'Sermons',
        icon: Video,
        iconColor: 'text-[var(--a-teal)]',
      },
      {
        href: '/admin/young-saints',
        label: 'Young Saints',
        icon: Baby,
        iconColor: 'text-[var(--a-amber)]',
      },
      {
        href: '/admin/leaders',
        label: 'Leaders & Team',
        icon: UserCheck,
        iconColor: 'text-[var(--a-teal)]',
      },
      {
        href: '/admin/pages',
        label: 'Page Content',
        icon: FileText,
        iconColor: 'text-[var(--a-blue)]',
      },
      {
        href: '/admin/gallery',
        label: 'Gallery',
        icon: Images,
        iconColor: 'text-[var(--a-green)]',
      },
      {
        href: '/admin/blog',
        label: 'Blog',
        icon: BookOpen,
        iconColor: 'text-[var(--a-amber)]',
      },
      {
        href: '/admin/media',
        label: 'Media Library',
        icon: ImageIcon,
        iconColor: 'text-[var(--a-pink)]',
      },
    ],
  },
  {
    label: 'SETTINGS',
    superAdminOnly: true,
    items: [
      {
        href: '/admin/settings',
        label: 'Site Settings',
        icon: Settings,
        iconColor: 'text-[var(--a-amber)]',
        superAdminOnly: true,
      },
      {
        href: '/admin/users',
        label: 'User Roles',
        icon: ShieldAlert,
        iconColor: 'text-[var(--a-primary)]',
        superAdminOnly: true,
      },
      {
        href: '/admin/audit-log',
        label: 'Audit Log',
        icon: ClipboardList,
        iconColor: 'text-[var(--a-muted)]',
        superAdminOnly: true,
      },
    ],
  },
];

interface SidebarProps {
  role: Role;
  userName: string;
  unreadCount: number;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return 'OH';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function Sidebar({
  role,
  userName,
  unreadCount,
  collapsed,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const pathname = usePathname();
  const [tooltip, setTooltip] = useState<{ label: string; top: number; left: number } | null>(null);
  const visibleGroups = ADMIN_NAV_GROUPS.filter(
    (group) => !group.superAdminOnly || role === 'super_admin'
  );

  function showTooltip(e: React.MouseEvent<HTMLElement> | React.FocusEvent<HTMLElement>, label: string) {
    const rect = e.currentTarget.getBoundingClientRect();
    setTooltip({
      label,
      top: rect.top + rect.height / 2,
      left: rect.right + 10,
    });
  }

  function hideTooltip() {
    setTooltip(null);
  }

  const renderNavContent = (isCompact: boolean, isMobileDrawer: boolean) => (
    <div className="flex flex-col h-full bg-[var(--a-surface)] border-r border-[var(--a-border)]">
      {/* Top Brand */}
      <div
        className={`h-16 border-b border-[var(--a-border)] flex items-center shrink-0 ${
          isCompact ? 'justify-center px-2' : 'justify-between px-4'
        }`}
      >
        <Link
          href="/admin"
          onClick={isMobileDrawer ? onCloseMobile : undefined}
          className="flex items-center gap-2.5 min-w-0"
          title="Open Heavens Staff Portal"
        >
          <Image
            src="/the-redeemed-christian-church-of-god.webp"
            alt="Open Heavens Christian Centre"
            width={36}
            height={36}
            className="w-9 h-9 object-contain shrink-0 rounded-sm"
            priority
          />
          {!isCompact && (
            <div className="min-w-0">
              <p className="text-[15px] font-bold text-[var(--a-ink)] leading-tight truncate">
                Open Heavens
              </p>
              <p className="text-[11px] font-medium text-[var(--a-muted)] leading-tight">
                Staff Portal
              </p>
            </div>
          )}
        </Link>

        {isMobileDrawer && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="p-2 rounded-[8px] text-[var(--a-muted)] hover:bg-[var(--a-bg)] hover:text-[var(--a-ink)]"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Navigation Groups */}
      <nav
        className="flex-1 min-h-0 px-3 py-4 space-y-6 overflow-y-auto"
        aria-label="Admin Navigation"
      >
        {visibleGroups.map((group) => {
          const items = group.items.filter(
            (item) => !item.superAdminOnly || role === 'super_admin'
          );
          return (
            <div key={group.label} className="space-y-1">
              {!isCompact && (
                <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--a-muted)]">
                  {group.label}
                </p>
              )}
              <ul className="space-y-1">
                {items.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    pathname === item.href ||
                    (item.href !== '/admin' && pathname.startsWith(item.href));

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={isMobileDrawer ? onCloseMobile : undefined}
                        onMouseEnter={isCompact ? (e) => showTooltip(e, item.label) : undefined}
                        onMouseLeave={isCompact ? hideTooltip : undefined}
                        onFocus={isCompact ? (e) => showTooltip(e, item.label) : undefined}
                        onBlur={isCompact ? hideTooltip : undefined}
                        title={isCompact ? item.label : undefined}
                        aria-label={isCompact ? item.label : undefined}
                        aria-current={isActive ? 'page' : undefined}
                        className={`relative flex items-center h-10 rounded-[8px] transition-colors ${
                          isCompact ? 'justify-center px-2' : 'justify-between px-3'
                        } ${
                          isActive
                            ? 'bg-[var(--a-primary-soft)] text-[var(--a-primary)] font-semibold'
                            : 'text-[var(--a-ink)] hover:bg-[var(--a-bg)] font-medium'
                        }`}
                      >
                        {isActive && (
                          <span
                            className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-[var(--a-primary)]"
                            aria-hidden="true"
                          />
                        )}
                        <span className="flex items-center gap-3 min-w-0">
                          <Icon
                            className={`w-5 h-5 shrink-0 ${
                              isActive ? 'text-[var(--a-primary)]' : item.iconColor
                            }`}
                            aria-hidden="true"
                          />
                          {!isCompact && (
                            <span className="text-[15px] truncate">{item.label}</span>
                          )}
                        </span>
                        {!isCompact && item.href === '/admin/submissions' && unreadCount > 0 && (
                          <span
                            className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--a-pink-soft)] text-[var(--a-pink-text)]"
                            aria-label={`${unreadCount} unread submissions`}
                          >
                            {unreadCount}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      {/* Pinned User Card */}
      <div className="p-3 border-t border-[var(--a-border)] shrink-0">
        {isCompact ? (
          <div className="flex flex-col items-center gap-2">
            <div
              className="w-9 h-9 rounded-full bg-[var(--a-primary-soft)] text-[var(--a-primary)] font-bold text-xs flex items-center justify-center"
              title={`${userName} (${role === 'super_admin' ? 'Super Admin' : 'Editor'})`}
            >
              {getInitials(userName)}
            </div>
            <form action={logoutAction}>
              <button
                type="submit"
                className="p-2 rounded-[8px] text-[var(--a-muted)] hover:bg-[var(--a-danger-soft)] hover:text-[var(--a-danger-text)] transition-colors"
                aria-label="Sign out"
                title="Sign out"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          </div>
        ) : (
          <div className="p-2.5 rounded-[10px] bg-[var(--a-bg)] border border-[var(--a-border)] space-y-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-[var(--a-primary-soft)] text-[var(--a-primary)] font-bold text-xs flex items-center justify-center shrink-0">
                {getInitials(userName)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold text-[var(--a-ink)] truncate">
                  {userName}
                </p>
                <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[var(--a-primary-soft)] text-[var(--a-primary)]">
                  {role === 'super_admin' ? 'Super Admin' : 'Editor'}
                </span>
              </div>
            </div>
            <form action={logoutAction}>
              <button
                type="submit"
                className="w-full h-9 px-3 rounded-[8px] border border-[var(--a-border)] bg-[var(--a-surface)] text-[13px] font-medium text-[var(--a-ink)] hover:bg-[var(--a-danger-soft)] hover:text-[var(--a-danger-text)] hover:border-transparent transition-colors inline-flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Sign out</span>
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop & Tablet Sidebar */}
      <aside
        className={`hidden md:block shrink-0 transition-[width] duration-200 ${
          collapsed ? 'w-[76px]' : 'w-[260px]'
        }`}
      >
        <div className="sticky top-0 h-screen overflow-hidden">{renderNavContent(collapsed, false)}</div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[260px] max-w-[85vw] h-full shadow-xl">
            {renderNavContent(false, true)}
          </aside>
        </div>
      )}
      {/* Collapsed Icon Tooltip Portal */}
      {collapsed &&
        tooltip &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="tooltip"
            style={{ top: `${tooltip.top}px`, left: `${tooltip.left}px` }}
            className="admin-theme fixed -translate-y-1/2 z-[120] px-2.5 py-1.5 rounded-[6px] bg-[var(--a-ink)] text-white text-[12px] font-medium whitespace-nowrap shadow-md pointer-events-none"
          >
            {tooltip.label}
          </div>,
          document.body
        )}
    </>
  );
}
