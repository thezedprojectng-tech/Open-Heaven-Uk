'use client';

import React, { useState, useMemo } from 'react';
import { Plus, Trash2, Edit, Copy, Video, Star } from 'lucide-react';
import { Sermon, SermonSeries, Role } from '@/types';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { AdminButton } from '@/components/admin/AdminButton';
import { DataTable, DataTableColumn, DataTableAction } from '@/components/admin/DataTable';
import { StatusBadge } from '@/components/admin/StatusBadge';
import { AdminDrawer, ConfirmDialog } from '@/components/admin/AdminDrawer';
import { AdminToast, ToastMessage } from '@/components/admin/AdminToast';
import {
  AdminField,
  AdminFormSection,
  ADMIN_INPUT_CLASS,
  ADMIN_SELECT_CLASS,
  ADMIN_TEXTAREA_CLASS,
} from '@/components/admin/AdminField';
import { saveSermonAction, deleteSermonAction } from '@/lib/actions/admin';
import { scrollToFirstAdminError } from '@/lib/validation/admin-errors';

const PAGE_SIZE = 10;

const EMPTY_SERMON: Partial<Sermon> = {
  title: '',
  slug: '',
  date: new Date().toISOString().split('T')[0],
  series_id: '',
  speaker: 'Pastor John Adebayo',
  youtube_url: '',
  audio_url: '',
  duration: '',
  scripture: '',
  notes: '',
  is_featured: false,
  status: 'published',
};

export function SermonsManager({
  initialSermons,
  series,
  userRole,
}: {
  initialSermons: Sermon[];
  series: SermonSeries[];
  userRole: Role;
}) {
  const [sermons, setSermons] = useState<Sermon[]>(initialSermons);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [current, setCurrent] = useState<Partial<Sermon>>(EMPTY_SERMON);
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'draft' | 'published'>('all');
  const [sortBy, setSortBy] = useState<'date-desc' | 'date-asc' | 'title'>('date-desc');
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<Sermon | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return sermons
      .filter((s) => {
        const matchesSearch =
          s.title.toLowerCase().includes(q) || s.speaker.toLowerCase().includes(q);
        const matchesStatus = statusFilter === 'all' || s.status === statusFilter;
        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        if (sortBy === 'title') return a.title.localeCompare(b.title);
        if (sortBy === 'date-asc') return a.date.localeCompare(b.date);
        return b.date.localeCompare(a.date);
      });
  }, [sermons, search, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function updateField<K extends keyof Sermon>(key: K, value: Sermon[K]) {
    setCurrent((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => {
      if (!prev[key as string]) return prev;
      const next = { ...prev };
      delete next[key as string];
      return next;
    });
    setIsDirty(true);
  }

  function openCreate() {
    setCurrent({ ...EMPTY_SERMON, date: new Date().toISOString().split('T')[0] });
    setFieldErrors({});
    setIsDirty(false);
    setDrawerOpen(true);
  }

  function openEdit(s: Sermon) {
    setCurrent(s);
    setFieldErrors({});
    setIsDirty(false);
    setDrawerOpen(true);
  }

  function openDuplicate(s: Sermon) {
    setCurrent({
      ...s,
      id: undefined,
      title: `${s.title} (Copy)`,
      slug: `${s.slug}-copy`,
      is_featured: false,
      status: 'draft',
    });
    setIsDirty(true);
    setDrawerOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    setSaving(true);
    try {
      const res = await saveSermonAction({
        id: current.id,
        title: current.title || '',
        slug: current.slug || '',
        date: current.date || '',
        series_id: current.series_id || null,
        speaker: current.speaker || '',
        youtube_url: current.youtube_url || '',
        audio_url: current.audio_url || '',
        duration: current.duration || '',
        scripture: current.scripture || '',
        notes: current.notes || '',
        is_featured: Boolean(current.is_featured),
        status: (current.status as 'draft' | 'published') || 'published',
      });
      if (!res.success) {
        if (res.fieldErrors) {
          setFieldErrors(res.fieldErrors);
          scrollToFirstAdminError();
        }
        setToast({
          id: Date.now().toString(),
          type: 'error',
          message: res.error || 'Failed to save sermon.',
        });
        return;
      }
      const seriesTitle = series.find((sr) => sr.id === current.series_id)?.title || '';
      if (current.id) {
        setSermons(
          sermons.map((s) =>
            s.id === current.id ? ({ ...s, ...current, series_title: seriesTitle } as Sermon) : s
          )
        );
      } else {
        setSermons([
          { ...current, id: Date.now().toString(), series_title: seriesTitle } as Sermon,
          ...sermons,
        ]);
      }
      setIsDirty(false);
      setDrawerOpen(false);
      setToast({ id: Date.now().toString(), type: 'success', message: 'Sermon saved.' });
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteSermonAction(deleteTarget.id);
      if (!res.success) {
        setToast({ id: Date.now().toString(), type: 'error', message: res.error || 'Delete failed.' });
        return;
      }
      setSermons(sermons.filter((s) => s.id !== deleteTarget.id));
      setDeleteTarget(null);
      setToast({ id: Date.now().toString(), type: 'success', message: 'Sermon deleted.' });
    } finally {
      setDeleting(false);
    }
  }

  const columns: DataTableColumn<Sermon>[] = [
    {
      key: 'title',
      header: 'Sermon',
      render: (s) => (
        <div className="min-w-0 flex items-center gap-2">
          <div className="min-w-0">
            <p className="font-semibold text-[var(--a-ink)] truncate flex items-center gap-1.5">
              <span>{s.title}</span>
              {s.is_featured && (
                <Star
                  className="w-3.5 h-3.5 text-[var(--a-amber)] fill-[var(--a-amber)] shrink-0"
                  aria-label="Featured sermon"
                />
              )}
            </p>
            {s.series_title && (
              <p className="text-[12px] text-[var(--a-teal-text)] truncate">{s.series_title}</p>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'speaker',
      header: 'Speaker',
      render: (s) => <span className="text-[13px] text-[var(--a-ink)]">{s.speaker}</span>,
    },
    {
      key: 'date',
      header: 'Date',
      render: (s) => <span className="font-mono text-[13px] text-[var(--a-muted)]">{s.date}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (s) => <StatusBadge status={s.status} />,
    },
  ];

  const actions: DataTableAction<Sermon>[] = [
    { label: 'Edit', icon: <Edit className="w-4 h-4" aria-hidden="true" />, onClick: openEdit },
    {
      label: 'Duplicate',
      icon: <Copy className="w-4 h-4" aria-hidden="true" />,
      onClick: openDuplicate,
    },
    {
      label: 'Delete',
      icon: <Trash2 className="w-4 h-4" aria-hidden="true" />,
      destructive: true,
      hidden: () => userRole !== 'super_admin',
      onClick: (s) => setDeleteTarget(s),
    },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Sermons"
        description="Manage YouTube sermon links, series assignments, scripture references, and featured messages."
        action={
          <AdminButton
            variant="primary"
            onClick={openCreate}
            icon={<Plus className="w-4 h-4" aria-hidden="true" />}
          >
            Add sermon
          </AdminButton>
        }
      />

      <DataTable
        rows={paginated}
        columns={columns}
        actions={actions}
        searchValue={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search sermons by title or speaker..."
        filterChips={[
          { value: 'all', label: 'All' },
          { value: 'published', label: 'Published' },
          { value: 'draft', label: 'Draft' },
        ]}
        activeFilter={statusFilter}
        onFilterChange={(val) => {
          setStatusFilter(val as typeof statusFilter);
          setPage(1);
        }}
        sortOptions={[
          { value: 'date-desc', label: 'Date (Newest first)' },
          { value: 'date-asc', label: 'Date (Oldest first)' },
          { value: 'title', label: 'Title (A–Z)' },
        ]}
        activeSort={sortBy}
        onSortChange={(val) => setSortBy(val as typeof sortBy)}
        page={page}
        totalPages={totalPages}
        totalCount={filtered.length}
        onPageChange={setPage}
        emptyIcon={<Video className="w-6 h-6 text-[var(--a-teal)]" aria-hidden="true" />}
        emptyTitle="No sermons found"
        emptyDescription="Add a sermon recording with a YouTube link to share it on the Watch page."
        emptyAction={
          <AdminButton
            variant="primary"
            onClick={openCreate}
            icon={<Plus className="w-4 h-4" aria-hidden="true" />}
          >
            Add sermon
          </AdminButton>
        }
      />

      <AdminDrawer
        open={drawerOpen}
        title={current.id ? 'Edit Sermon' : 'Add Sermon'}
        subtitle={current.id ? current.title : 'Publish a message to the Watch library.'}
        isDirty={isDirty}
        onClose={() => setDrawerOpen(false)}
        footer={
          <>
            <AdminButton variant="secondary" onClick={() => setDrawerOpen(false)} disabled={saving}>
              Cancel
            </AdminButton>
            <AdminButton type="submit" form="sermon-form" variant="primary" loading={saving}>
              Save sermon
            </AdminButton>
          </>
        }
      >
        <form id="sermon-form" onSubmit={handleSave} noValidate className="space-y-6">
          <AdminFormSection title="Sermon Details">
            <AdminField label="Sermon Title" htmlFor="ser-title" required error={fieldErrors.title}>
              <input
                id="ser-title"
                required
                value={current.title || ''}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder="e.g. Walking in the Light"
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <AdminField label="Speaker" htmlFor="ser-speaker" required error={fieldErrors.speaker}>
                <input
                  id="ser-speaker"
                  required
                  value={current.speaker || ''}
                  onChange={(e) => updateField('speaker', e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                />
              </AdminField>
              <AdminField label="Date Preached" htmlFor="ser-date" required error={fieldErrors.date}>
                <input
                  id="ser-date"
                  type="date"
                  required
                  value={current.date || ''}
                  onChange={(e) => updateField('date', e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                />
              </AdminField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <AdminField label="Series" htmlFor="ser-series">
                <select
                  id="ser-series"
                  value={current.series_id || ''}
                  onChange={(e) => updateField('series_id', e.target.value)}
                  className={ADMIN_SELECT_CLASS}
                >
                  <option value="">Standalone message</option>
                  {series.map((sr) => (
                    <option key={sr.id} value={sr.id}>
                      {sr.title}
                    </option>
                  ))}
                </select>
              </AdminField>
              <AdminField label="Scripture Reference" htmlFor="ser-scrip">
                <input
                  id="ser-scrip"
                  value={current.scripture || ''}
                  onChange={(e) => updateField('scripture', e.target.value)}
                  placeholder="John 8:12"
                  className={ADMIN_INPUT_CLASS}
                />
              </AdminField>
            </div>
          </AdminFormSection>

          <AdminFormSection title="Media & Notes">
            <AdminField
              label="YouTube URL"
              htmlFor="ser-yt"
              required
              helper="Supports youtube.com/watch?v=... or youtu.be/..."
              error={fieldErrors.youtube_url}
            >
              <input
                id="ser-yt"
                type="url"
                required
                value={current.youtube_url || ''}
                onChange={(e) => updateField('youtube_url', e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <AdminField label="Audio URL (optional)" htmlFor="ser-audio">
                <input
                  id="ser-audio"
                  type="url"
                  value={current.audio_url || ''}
                  onChange={(e) => updateField('audio_url', e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                />
              </AdminField>
              <AdminField label="Duration" htmlFor="ser-dur">
                <input
                  id="ser-dur"
                  value={current.duration || ''}
                  onChange={(e) => updateField('duration', e.target.value)}
                  placeholder="42 mins"
                  className={ADMIN_INPUT_CLASS}
                />
              </AdminField>
            </div>

            <AdminField label="Sermon Notes" htmlFor="ser-notes">
              <textarea
                id="ser-notes"
                rows={4}
                value={current.notes || ''}
                onChange={(e) => updateField('notes', e.target.value)}
                className={ADMIN_TEXTAREA_CLASS}
              />
            </AdminField>
          </AdminFormSection>

          <AdminFormSection title="Publishing">
            <AdminField label="Status" htmlFor="ser-status">
              <select
                id="ser-status"
                value={current.status || 'published'}
                onChange={(e) => updateField('status', e.target.value as 'draft' | 'published')}
                className={ADMIN_SELECT_CLASS}
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </AdminField>

            <label className="flex items-center gap-2.5 text-[14px] font-medium text-[var(--a-ink)] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(current.is_featured)}
                onChange={(e) => updateField('is_featured', e.target.checked)}
                className="w-4 h-4 rounded border-[var(--a-border)] text-[var(--a-primary)]"
              />
              <span>Feature this sermon on the homepage</span>
            </label>
          </AdminFormSection>
        </form>
      </AdminDrawer>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.title}"?`}
        description={`This will permanently remove "${deleteTarget?.title}" from the sermon library.`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <AdminToast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
