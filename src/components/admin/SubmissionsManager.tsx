'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
  Download,
  Trash2,
  Search,
  RefreshCw,
  Inbox,
  ChevronLeft,
  ChevronRight,
  Mail,
} from 'lucide-react';
import { FormSubmission, Role } from '@/types';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { AdminButton } from '@/components/admin/AdminButton';
import { StatusBadge } from '@/components/admin/StatusBadge';
import { EmptyState } from '@/components/admin/EmptyState';
import { ConfirmDialog } from '@/components/admin/AdminDrawer';
import { AdminToast, ToastMessage } from '@/components/admin/AdminToast';
import {
  AdminField,
  ADMIN_SELECT_CLASS,
  ADMIN_TEXTAREA_CLASS,
} from '@/components/admin/AdminField';
import {
  updateSubmissionAction,
  deleteSubmissionAction,
  exportSubmissionsCsvAction,
  purgeExpiredSubmissionsAction,
} from '@/lib/actions/admin';

const PAGE_SIZE = 12;

const TABS = [
  { id: 'all', label: 'All' },
  { id: 'visitor', label: 'Visitor' },
  { id: 'prayer', label: 'Prayer' },
  { id: 'contact', label: 'Contact' },
  { id: 'home_group', label: 'Home Group' },
  { id: 'young_saints', label: 'Young Saints' },
];

function getSubmissionPreview(sub: FormSubmission): string {
  const payload = sub.payload || {};
  const msg =
    (payload.message as string) ||
    (payload.prayer_request as string) ||
    (payload.notes as string) ||
    (payload.email as string) ||
    '';
  return msg ? String(msg).slice(0, 90) : 'Submitted via website form';
}

function getSubmissionTitle(sub: FormSubmission): string {
  const payload = sub.payload || {};
  return (
    (payload.name as string) ||
    (payload.full_name as string) ||
    (payload.email as string) ||
    'Anonymous Visitor'
  );
}

export function SubmissionsManager({
  initialSubmissions,
  staff,
  userRole,
}: {
  initialSubmissions: FormSubmission[];
  staff: Array<{ id: string; full_name: string; email?: string }>;
  userRole: Role;
}) {
  const [submissions, setSubmissions] = useState<FormSubmission[]>(initialSubmissions);
  const [typeTab, setTypeTab] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'new' | 'handled' | 'archived'>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<FormSubmission | null>(
    initialSubmissions[0] || null
  );
  const [notesDraft, setNotesDraft] = useState(initialSubmissions[0]?.admin_notes || '');
  const [assignedDraft, setAssignedDraft] = useState(initialSubmissions[0]?.assigned_to || '');
  const [statusDraft, setStatusDraft] = useState<'new' | 'handled' | 'archived'>(
    initialSubmissions[0]?.status || 'new'
  );
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<FormSubmission | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return submissions.filter((s) => {
      const matchesType = typeTab === 'all' || s.form_type === typeTab;
      const matchesStatus = statusFilter === 'all' || s.status === statusFilter;
      const payloadStr = JSON.stringify(s.payload || {}).toLowerCase();
      const matchesSearch =
        !q ||
        payloadStr.includes(q) ||
        (s.admin_notes || '').toLowerCase().includes(q);
      return matchesType && matchesStatus && matchesSearch;
    });
  }, [submissions, typeTab, statusFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function selectSubmission(sub: FormSubmission) {
    setSelected(sub);
    setNotesDraft(sub.admin_notes || '');
    setAssignedDraft(sub.assigned_to || '');
    setStatusDraft(sub.status);
  }

  useEffect(() => {
    if (selected && !submissions.some((s) => s.id === selected.id)) {
      setSelected(null);
    }
  }, [submissions, selected]);

  async function handleSaveDetail(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      const res = await updateSubmissionAction(selected.id, {
        status: statusDraft,
        assigned_to: assignedDraft || null,
        admin_notes: notesDraft,
      });
      if (!res.success) {
        setToast({ id: Date.now().toString(), type: 'error', message: res.error || 'Update failed.' });
        return;
      }
      const updated: FormSubmission = {
        ...selected,
        status: statusDraft,
        assigned_to: assignedDraft || undefined,
        admin_notes: notesDraft,
      };
      setSubmissions(submissions.map((s) => (s.id === selected.id ? updated : s)));
      setSelected(updated);
      setToast({ id: Date.now().toString(), type: 'success', message: 'Submission updated.' });
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteSubmissionAction(deleteTarget.id);
      if (!res.success) {
        setToast({ id: Date.now().toString(), type: 'error', message: res.error || 'Delete failed.' });
        return;
      }
      const remaining = submissions.filter((s) => s.id !== deleteTarget.id);
      setSubmissions(remaining);
      if (selected?.id === deleteTarget.id) {
        if (remaining[0]) {
          selectSubmission(remaining[0]);
        } else {
          setSelected(null);
        }
      }
      setDeleteTarget(null);
      setToast({ id: Date.now().toString(), type: 'success', message: 'Submission deleted.' });
    } finally {
      setDeleting(false);
    }
  }

  async function handleExportCsv() {
    const res = await exportSubmissionsCsvAction();
    if (!res.success || !res.csv) {
      setToast({
        id: Date.now().toString(),
        type: 'error',
        message: !res.success ? res.error : 'CSV export failed.',
      });
      return;
    }
    const blob = new Blob([res.csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `open-heavens-submissions-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setToast({ id: Date.now().toString(), type: 'success', message: 'CSV exported.' });
  }

  async function handlePurgeExpired() {
    const res = await purgeExpiredSubmissionsAction();
    if (!res.success) {
      setToast({ id: Date.now().toString(), type: 'error', message: res.error || 'Purge failed.' });
      return;
    }
    setToast({
      id: Date.now().toString(),
      type: 'success',
      message: `Retention purge complete: ${res.deletedCount} expired record(s) removed.`,
    });
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Submissions"
        description="Review visitor cards, prayer requests, contact messages, and group enquiries."
        action={
          userRole === 'super_admin' ? (
            <div className="flex flex-wrap items-center gap-2.5">
              <AdminButton
                variant="secondary"
                onClick={handlePurgeExpired}
                icon={<RefreshCw className="w-4 h-4" aria-hidden="true" />}
              >
                Retention purge
              </AdminButton>
              <AdminButton
                variant="secondary"
                onClick={handleExportCsv}
                icon={<Download className="w-4 h-4" aria-hidden="true" />}
              >
                Export CSV
              </AdminButton>
            </div>
          ) : undefined
        }
      />

      {/* Form Type Tabs + Search/Status */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Form type">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={typeTab === t.id}
              onClick={() => {
                setTypeTab(t.id);
                setPage(1);
              }}
              className={`h-9 px-3.5 rounded-[8px] text-[13px] font-medium transition-colors ${
                typeTab === t.id
                  ? 'bg-[var(--a-primary-soft)] text-[var(--a-primary)] font-semibold'
                  : 'bg-[var(--a-surface)] text-[var(--a-muted)] border border-[var(--a-border)] hover:text-[var(--a-ink)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-[var(--a-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by name, email, message, or notes..."
              aria-label="Search submissions"
              className="w-full h-11 pl-10 pr-3.5 rounded-[8px] border border-[var(--a-border)] bg-[var(--a-surface)] text-[14px] text-[var(--a-ink)] placeholder:text-[var(--a-muted)] focus:outline-none focus:border-[var(--a-primary)] focus:ring-2 focus:ring-[var(--a-primary)]/20"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Submission status">
            {(['all', 'new', 'handled', 'archived'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setStatusFilter(st);
                  setPage(1);
                }}
                className={`h-9 px-3 rounded-[8px] text-[13px] font-medium capitalize transition-colors ${
                  statusFilter === st
                    ? 'bg-[var(--a-primary-soft)] text-[var(--a-primary)] font-semibold'
                    : 'bg-[var(--a-surface)] text-[var(--a-muted)] border border-[var(--a-border)] hover:text-[var(--a-ink)]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Two-Pane Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Pane: Submission List */}
        <div className="lg:col-span-5 admin-card overflow-hidden">
          {paginated.length === 0 ? (
            <EmptyState
              icon={<Inbox className="w-6 h-6 text-[var(--a-pink)]" aria-hidden="true" />}
              title="No submissions found"
              description="New visitor cards, prayer requests, and contact messages will appear here."
            />
          ) : (
            <>
              <div className="divide-y divide-[var(--a-border)]">
                {paginated.map((sub) => {
                  const isSelected = selected?.id === sub.id;
                  const isUnread = sub.status === 'new';
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => selectSubmission(sub)}
                      className={`w-full text-left px-4 py-3.5 transition-colors flex items-start gap-3 ${
                        isSelected
                          ? 'bg-[var(--a-primary-soft)]/50'
                          : 'hover:bg-[var(--a-bg)]/70'
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full mt-2 shrink-0 ${
                          isUnread ? 'bg-[var(--a-pink)]' : 'bg-transparent'
                        }`}
                        aria-label={isUnread ? 'Unread' : undefined}
                      />
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <StatusBadge
                            status={sub.form_type}
                            variant={isUnread ? 'new' : 'blue'}
                          />
                          <span className="text-[11px] font-mono text-[var(--a-muted)] shrink-0">
                            {new Date(sub.created_at).toLocaleDateString('en-GB', {
                              day: 'numeric',
                              month: 'short',
                            })}
                          </span>
                        </div>
                        <p className="text-[14px] font-semibold text-[var(--a-ink)] truncate">
                          {getSubmissionTitle(sub)}
                        </p>
                        <p className="text-[13px] text-[var(--a-muted)] line-clamp-2">
                          {getSubmissionPreview(sub)}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {totalPages > 1 && (
                <div className="px-4 py-3 border-t border-[var(--a-border)] flex items-center justify-between text-[12px] text-[var(--a-muted)]">
                  <span>
                    Page {page} of {totalPages}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPage(Math.max(1, page - 1))}
                      disabled={page === 1}
                      aria-label="Previous page"
                      className="p-1.5 rounded-[6px] border border-[var(--a-border)] disabled:opacity-40"
                    >
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPage(Math.min(totalPages, page + 1))}
                      disabled={page >= totalPages}
                      aria-label="Next page"
                      className="p-1.5 rounded-[6px] border border-[var(--a-border)] disabled:opacity-40"
                    >
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Right Pane: Submission Detail */}
        <div className="lg:col-span-7 admin-card p-6">
          {!selected ? (
            <EmptyState
              icon={<Mail className="w-6 h-6 text-[var(--a-muted)]" aria-hidden="true" />}
              title="Select a submission"
              description="Choose an item from the list on the left to view details, assign a team member, or add notes."
            />
          ) : (
            <form onSubmit={handleSaveDetail} className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[var(--a-border)]">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <StatusBadge
                      status={selected.form_type}
                      variant="blue"
                    />
                    <StatusBadge
                      status={selected.status}
                      variant={
                        selected.status === 'new'
                          ? 'new'
                          : selected.status === 'handled'
                          ? 'resolved'
                          : 'archived'
                      }
                    />
                  </div>
                  <h2 className="text-[20px] font-bold text-[var(--a-ink)] admin-page-title pt-1">
                    {getSubmissionTitle(selected)}
                  </h2>
                  <p className="text-[12px] font-mono text-[var(--a-muted)]">
                    Received {new Date(selected.created_at).toLocaleString('en-GB')}
                  </p>
                </div>

                {userRole === 'super_admin' && (
                  <AdminButton
                    variant="destructive"
                    onClick={() => setDeleteTarget(selected)}
                    icon={<Trash2 className="w-4 h-4" aria-hidden="true" />}
                  >
                    Delete
                  </AdminButton>
                )}
              </div>

              {/* Submitted Fields */}
              <div className="space-y-3">
                <h3 className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[var(--a-muted)]">
                  Submitted Details
                </h3>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[var(--a-bg)] p-4 rounded-[10px] border border-[var(--a-border)]">
                  {Object.entries(selected.payload || {}).map(([key, val]) => (
                    <div key={key} className="space-y-0.5 min-w-0">
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-[var(--a-muted)]">
                        {key.replace(/_/g, ' ')}
                      </dt>
                      <dd className="text-[14px] text-[var(--a-ink)] break-words">
                        {typeof val === 'boolean' ? (val ? 'Yes' : 'No') : String(val || '—')}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Triage Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <AdminField label="Status" htmlFor="sub-status">
                  <select
                    id="sub-status"
                    value={statusDraft}
                    onChange={(e) =>
                      setStatusDraft(e.target.value as 'new' | 'handled' | 'archived')
                    }
                    className={ADMIN_SELECT_CLASS}
                  >
                    <option value="new">New (Unread)</option>
                    <option value="handled">Handled</option>
                    <option value="archived">Archived</option>
                  </select>
                </AdminField>

                <AdminField label="Assign to staff" htmlFor="sub-assign">
                  <select
                    id="sub-assign"
                    value={assignedDraft}
                    onChange={(e) => setAssignedDraft(e.target.value)}
                    className={ADMIN_SELECT_CLASS}
                  >
                    <option value="">Unassigned</option>
                    {staff.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.full_name || st.email}
                      </option>
                    ))}
                  </select>
                </AdminField>
              </div>

              <AdminField
                label="Internal Notes"
                htmlFor="sub-notes"
                helper="Visible only to church staff in the admin portal."
              >
                <textarea
                  id="sub-notes"
                  rows={4}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  placeholder="Record follow-up calls, prayer notes, or pastoral actions..."
                  className={ADMIN_TEXTAREA_CLASS}
                />
              </AdminField>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-[var(--a-border)]">
                <AdminButton type="submit" variant="primary" loading={saving}>
                  Save changes
                </AdminButton>
              </div>
            </form>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete submission from "${deleteTarget ? getSubmissionTitle(deleteTarget) : ''}"?`}
        description="This submission and its internal notes will be permanently deleted."
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <AdminToast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
