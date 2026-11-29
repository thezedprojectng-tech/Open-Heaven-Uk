'use client';

import React, { useState, useMemo } from 'react';
import { ClipboardList } from 'lucide-react';
import { AuditLogEntry } from '@/types';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { DataTable, DataTableColumn } from '@/components/admin/DataTable';
import { StatusBadge } from '@/components/admin/StatusBadge';

const PAGE_SIZE = 20;

export function AuditLogViewer({ initialLogs }: { initialLogs: AuditLogEntry[] }) {
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState<string>('all');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    return initialLogs.filter((log) => {
      const q = search.toLowerCase();
      const matchesSearch =
        (log.user_email || '').toLowerCase().includes(q) ||
        log.entity_type.toLowerCase().includes(q) ||
        (log.entity_id || '').toLowerCase().includes(q);
      const matchesAction = actionFilter === 'all' || log.action === actionFilter;
      return matchesSearch && matchesAction;
    });
  }, [initialLogs, search, actionFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const columns: DataTableColumn<AuditLogEntry>[] = [
    {
      key: 'timestamp',
      header: 'Timestamp',
      render: (log) => (
        <span className="font-mono text-[12px] text-[var(--a-muted)] whitespace-nowrap">
          {new Date(log.created_at).toLocaleString('en-GB')}
        </span>
      ),
    },
    {
      key: 'actor',
      header: 'Actor',
      render: (log) => (
        <span className="font-medium text-[var(--a-ink)]">{log.user_email || 'system'}</span>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (log) => (
        <StatusBadge
          status={log.action}
          variant={
            log.action === 'DELETE' || log.action === 'LOGIN_BLOCKED'
              ? 'danger'
              : log.action === 'INSERT'
              ? 'published'
              : 'blue'
          }
        />
      ),
    },
    {
      key: 'entity',
      header: 'Entity',
      render: (log) => (
        <span className="font-mono text-[12px] text-[var(--a-ink)]">{log.entity_type}</span>
      ),
    },
    {
      key: 'record',
      header: 'Record ID',
      render: (log) => (
        <span className="font-mono text-[12px] text-[var(--a-muted)] truncate max-w-[140px] block">
          {log.entity_id || '—'}
        </span>
      ),
    },
    {
      key: 'details',
      header: 'Changed Fields',
      render: (log) => (
        <span className="font-mono text-[12px] text-[var(--a-muted)] truncate max-w-[240px] block">
          {log.new_values
            ? JSON.stringify(log.new_values)
            : log.old_values
            ? JSON.stringify(log.old_values)
            : '—'}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Audit Log"
        description="Read-only history of admin logins, content updates, role changes, and deletions. Restricted to Super Administrators."
      />

      <DataTable
        rows={paginated}
        columns={columns}
        searchValue={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search actor email, entity, or record ID..."
        sortOptions={[
          { value: 'all', label: 'All Actions' },
          { value: 'INSERT', label: 'INSERT' },
          { value: 'UPDATE', label: 'UPDATE' },
          { value: 'DELETE', label: 'DELETE' },
          { value: 'LOGIN', label: 'LOGIN' },
          { value: 'LOGOUT', label: 'LOGOUT' },
          { value: 'LOGIN_BLOCKED', label: 'LOGIN_BLOCKED' },
          { value: 'PASSWORD_CHANGE', label: 'PASSWORD_CHANGE' },
        ]}
        activeSort={actionFilter}
        onSortChange={(val) => {
          setActionFilter(val);
          setPage(1);
        }}
        page={page}
        totalPages={totalPages}
        totalCount={filtered.length}
        onPageChange={setPage}
        emptyIcon={<ClipboardList className="w-6 h-6 text-[var(--a-muted)]" aria-hidden="true" />}
        emptyTitle="No audit entries yet"
        emptyDescription="Actions taken in the staff portal will be logged here automatically."
      />
    </div>
  );
}
