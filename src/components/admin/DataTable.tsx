'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Search, MoreHorizontal, ChevronLeft, ChevronRight } from 'lucide-react';
import { EmptyState } from './EmptyState';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right';
  render: (row: T) => React.ReactNode;
}

export interface DataTableAction<T> {
  label: string;
  icon?: React.ReactNode;
  destructive?: boolean;
  hidden?: (row: T) => boolean;
  onClick: (row: T) => void;
}

export interface FilterChip {
  value: string;
  label: string;
}

export interface SortOption {
  value: string;
  label: string;
}

interface DataTableProps<T extends { id: string }> {
  rows: T[];
  columns: DataTableColumn<T>[];
  actions?: DataTableAction<T>[];
  searchValue?: string;
  onSearchChange?: (val: string) => void;
  searchPlaceholder?: string;
  filterChips?: FilterChip[];
  activeFilter?: string;
  onFilterChange?: (val: string) => void;
  sortOptions?: SortOption[];
  activeSort?: string;
  onSortChange?: (val: string) => void;
  page?: number;
  totalPages?: number;
  totalCount?: number;
  onPageChange?: (page: number) => void;
  loading?: boolean;
  emptyIcon: React.ReactNode;
  emptyTitle: string;
  emptyDescription: string;
  emptyAction?: React.ReactNode;
}

const MENU_COLLISION_PADDING = 8;

function RowActionsMenu<T>({
  row,
  actions,
}: {
  row: T;
  actions: DataTableAction<T>[];
}) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number; ready: boolean }>({
    top: 0,
    left: 0,
    ready: false,
  });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const visibleActions = actions.filter((a) => !a.hidden || !a.hidden(row));

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const menuWidth = menuRef.current?.offsetWidth || 176;
    const menuHeight = menuRef.current?.offsetHeight || visibleActions.length * 36 + 8;

    const spaceBelow = window.innerHeight - rect.bottom - MENU_COLLISION_PADDING;
    const spaceAbove = rect.top - MENU_COLLISION_PADDING;

    let top = rect.bottom + 6;
    if (spaceBelow < menuHeight && spaceAbove >= menuHeight) {
      top = rect.top - 6 - menuHeight;
    } else if (spaceBelow < menuHeight) {
      top = Math.max(
        MENU_COLLISION_PADDING,
        window.innerHeight - menuHeight - MENU_COLLISION_PADDING
      );
    }

    let left = rect.right - menuWidth;
    if (left < MENU_COLLISION_PADDING) {
      left = rect.left;
    }
    left = Math.min(
      Math.max(MENU_COLLISION_PADDING, left),
      window.innerWidth - menuWidth - MENU_COLLISION_PADDING
    );

    setCoords({ top, left, ready: true });
  }, [visibleActions.length]);

  useEffect(() => {
    if (!open) {
      setCoords((prev) => ({ ...prev, ready: false }));
      return;
    }

    updatePosition();
    const raf = window.requestAnimationFrame(updatePosition);

    const onOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onEsc);
    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);
    return () => {
      window.cancelAnimationFrame(raf);
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onEsc);
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [open, updatePosition]);

  if (visibleActions.length === 0) return null;

  return (
    <div className="relative inline-block text-left">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-8 h-8 rounded-[8px] inline-flex items-center justify-center text-[var(--a-muted)] hover:text-[var(--a-ink)] hover:bg-[var(--a-bg)] transition-colors"
        aria-label="Row actions"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <MoreHorizontal className="w-4 h-4" aria-hidden="true" />
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            style={{
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              visibility: coords.ready ? 'visible' : 'hidden',
            }}
            className="admin-theme fixed w-44 rounded-[10px] bg-[var(--a-surface)] border border-[var(--a-border)] shadow-lg py-1 z-[100]"
            role="menu"
          >
            {visibleActions.map((action) => (
              <button
                key={action.label}
                type="button"
                onClick={() => {
                  setOpen(false);
                  action.onClick(row);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium text-left transition-colors ${
                  action.destructive
                    ? 'text-[var(--a-danger-text)] hover:bg-[var(--a-danger-soft)]'
                    : 'text-[var(--a-ink)] hover:bg-[var(--a-bg)]'
                }`}
                role="menuitem"
              >
                {action.icon && <span className="w-4 h-4 shrink-0 inline-flex items-center">{action.icon}</span>}
                <span>{action.label}</span>
              </button>
            ))}
          </div>,
          document.body
        )}
    </div>
  );
}

export function DataTable<T extends { id: string }>({
  rows,
  columns,
  actions,
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search...',
  filterChips,
  activeFilter,
  onFilterChange,
  sortOptions,
  activeSort,
  onSortChange,
  page = 1,
  totalPages = 1,
  totalCount,
  onPageChange,
  loading = false,
  emptyIcon,
  emptyTitle,
  emptyDescription,
  emptyAction,
}: DataTableProps<T>) {
  return (
    <div className="space-y-4">
      {/* Toolbar */}
      {(onSearchChange || filterChips || sortOptions) && (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
            {onSearchChange && (
              <div className="relative flex-1 max-w-sm">
                <Search
                  className="w-4 h-4 text-[var(--a-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchValue || ''}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                  className="w-full h-11 pl-10 pr-3.5 rounded-[8px] border border-[var(--a-border)] bg-[var(--a-surface)] text-[14px] text-[var(--a-ink)] placeholder:text-[var(--a-muted)] focus:outline-none focus:border-[var(--a-primary)] focus:ring-2 focus:ring-[var(--a-primary)]/20"
                />
              </div>
            )}

            {filterChips && onFilterChange && (
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Status filter">
                {filterChips.map((chip) => {
                  const selected = activeFilter === chip.value;
                  return (
                    <button
                      key={chip.value}
                      type="button"
                      onClick={() => onFilterChange(chip.value)}
                      className={`h-9 px-3 rounded-[8px] text-[13px] font-medium transition-colors ${
                        selected
                          ? 'bg-[var(--a-primary-soft)] text-[var(--a-primary)] font-semibold'
                          : 'bg-[var(--a-surface)] text-[var(--a-muted)] border border-[var(--a-border)] hover:text-[var(--a-ink)]'
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {sortOptions && onSortChange && (
            <select
              value={activeSort || ''}
              onChange={(e) => onSortChange(e.target.value)}
              aria-label="Sort items"
              className="h-11 px-3 rounded-[8px] border border-[var(--a-border)] bg-[var(--a-surface)] text-[13px] font-medium text-[var(--a-ink)] focus:outline-none focus:border-[var(--a-primary)]"
            >
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      {/* Table Card */}
      <div className="admin-card">
        {loading ? (
          <div className="p-6 space-y-3" aria-busy="true" aria-label="Loading table">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-12 rounded-[8px] bg-[var(--a-bg)] animate-pulse" />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <EmptyState
            icon={emptyIcon}
            title={emptyTitle}
            description={emptyDescription}
            action={emptyAction}
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 bg-[var(--a-bg)] border-b border-[var(--a-border)]">
                  <tr>
                    {columns.map((col) => (
                      <th
                        key={col.key}
                        scope="col"
                        className={`px-4 py-3 text-[12px] font-semibold uppercase tracking-[0.04em] text-[var(--a-muted)] whitespace-nowrap ${
                          col.align === 'right' ? 'text-right' : 'text-left'
                        }`}
                      >
                        {col.header}
                      </th>
                    ))}
                    {actions && actions.length > 0 && (
                      <th
                        scope="col"
                        className="px-4 py-3 text-[12px] font-semibold uppercase tracking-[0.04em] text-[var(--a-muted)] text-right w-16"
                      >
                        Actions
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--a-border)]">
                  {rows.map((row) => (
                    <tr
                      key={row.id}
                      className="h-14 hover:bg-[var(--a-bg)]/60 transition-colors"
                    >
                      {columns.map((col) => (
                        <td
                          key={col.key}
                          className={`px-4 py-3 text-[14px] text-[var(--a-ink)] ${
                            col.align === 'right' ? 'text-right' : 'text-left'
                          }`}
                        >
                          {col.render(row)}
                        </td>
                      ))}
                      {actions && actions.length > 0 && (
                        <td className="px-4 py-3 text-right">
                          <RowActionsMenu row={row} actions={actions} />
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {onPageChange && totalPages > 1 && (
              <div className="px-4 py-3 border-t border-[var(--a-border)] bg-[var(--a-surface)] flex items-center justify-between gap-4 text-[13px] text-[var(--a-muted)]">
                <span>
                  Page <strong className="text-[var(--a-ink)]">{page}</strong> of{' '}
                  <strong className="text-[var(--a-ink)]">{totalPages}</strong>
                  {typeof totalCount === 'number' && ` (${totalCount} total)`}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onPageChange(Math.max(1, page - 1))}
                    disabled={page === 1}
                    className="h-8 px-2.5 rounded-[8px] border border-[var(--a-border)] bg-[var(--a-surface)] text-[var(--a-ink)] hover:bg-[var(--a-bg)] disabled:opacity-40 inline-flex items-center gap-1"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onPageChange(Math.min(totalPages, page + 1))}
                    disabled={page >= totalPages}
                    className="h-8 px-2.5 rounded-[8px] border border-[var(--a-border)] bg-[var(--a-surface)] text-[var(--a-ink)] hover:bg-[var(--a-bg)] disabled:opacity-40 inline-flex items-center gap-1"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
