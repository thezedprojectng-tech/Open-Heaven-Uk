'use client';

import React, { useState, useMemo } from 'react';
import { Plus, Trash2, Edit, Archive, Copy, Calendar } from 'lucide-react';
import { EventItem, Role } from '@/types';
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
import { MediaPicker } from '@/components/admin/MediaPicker';
import {
  saveEventAction,
  deleteEventAction,
  autoArchivePastEventsAction,
} from '@/lib/actions/admin';
import { useRouter } from 'next/navigation';
import { scrollToFirstAdminError } from '@/lib/validation/admin-errors';

const PAGE_SIZE = 10;

interface EventFormState extends Partial<EventItem> {
  recurrence_frequency?: 'weekly' | 'monthly';
  recurrence_day?: string;
  recurrence_until?: string;
}

const EMPTY_EVENT: EventFormState = {
  title: '',
  slug: '',
  description: '',
  date: new Date().toISOString().split('T')[0],
  start_time: '18:00',
  end_time: '20:00',
  venue: 'Main Auditorium, Edgware',
  image_url: '',
  image_alt: '',
  registration_url: '',
  online_link: '',
  status: 'draft',
  is_recurring: false,
  recurrence_frequency: 'weekly',
  recurrence_day: 'Sunday',
  recurrence_until: '',
};

export function EventsManager({
  initialEvents,
  userRole,
}: {
  initialEvents: EventItem[];
  userRole: Role;
}) {
  const router = useRouter();
  const [events, setEvents] = useState<EventItem[]>(initialEvents);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [current, setCurrent] = useState<EventFormState>(EMPTY_EVENT);
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'draft' | 'published' | 'archived'>('all');
  const [sortBy, setSortBy] = useState<'date-desc' | 'date-asc' | 'title'>('date-desc');
  const [page, setPage] = useState(1);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<EventItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    return events
      .filter((ev) => {
        const q = search.toLowerCase();
        const matchesSearch =
          ev.title.toLowerCase().includes(q) || ev.venue.toLowerCase().includes(q);
        const matchesStatus = statusFilter === 'all' || ev.status === statusFilter;
        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        if (sortBy === 'title') return a.title.localeCompare(b.title);
        if (sortBy === 'date-asc') return a.date.localeCompare(b.date);
        return b.date.localeCompare(a.date);
      });
  }, [events, search, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function updateField<K extends keyof EventFormState>(key: K, value: EventFormState[K]) {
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
    setCurrent({ ...EMPTY_EVENT, date: new Date().toISOString().split('T')[0] });
    setFieldErrors({});
    setIsDirty(false);
    setDrawerOpen(true);
  }

  function openEdit(ev: EventItem) {
    setCurrent({ ...ev, recurrence_frequency: 'weekly', recurrence_day: 'Sunday' });
    setFieldErrors({});
    setIsDirty(false);
    setDrawerOpen(true);
  }

  function openDuplicate(ev: EventItem) {
    setCurrent({
      ...ev,
      id: undefined,
      title: `${ev.title} (Copy)`,
      slug: `${ev.slug}-copy`,
      status: 'draft',
      recurrence_frequency: 'weekly',
      recurrence_day: 'Sunday',
    });
    setIsDirty(true);
    setDrawerOpen(true);
  }

  async function handleArchiveRow(ev: EventItem) {
    const res = await saveEventAction({
      id: ev.id,
      title: ev.title,
      slug: ev.slug,
      date: ev.date,
      start_time: ev.start_time || '',
      end_time: ev.end_time || '',
      venue: ev.venue,
      description: ev.description,
      image_url: ev.image_url || '',
      image_alt: ev.image_alt || '',
      registration_url: ev.registration_url || '',
      online_link: ev.online_link || '',
      status: 'archived',
      is_recurring: Boolean(ev.is_recurring),
    });
    if (!res.success) {
      setToast({ id: Date.now().toString(), type: 'error', message: res.error || 'Archive failed.' });
      return;
    }
    setEvents(events.map((item) => (item.id === ev.id ? { ...item, status: 'archived' } : item)));
    setToast({ id: Date.now().toString(), type: 'success', message: `"${ev.title}" archived.` });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    setSaving(true);
    try {
      const res = await saveEventAction({
        id: current.id,
        title: current.title || '',
        slug: current.slug || '',
        date: current.date || '',
        start_time: current.start_time || '',
        end_time: current.end_time || '',
        venue: current.venue || '',
        description: current.description || '',
        image_url: current.image_url || '',
        image_alt: current.image_alt || '',
        registration_url: current.registration_url || '',
        online_link: current.online_link || '',
        status: (current.status as 'draft' | 'published' | 'archived') || 'draft',
        is_recurring: Boolean(current.is_recurring),
        recurrence_frequency: current.is_recurring ? current.recurrence_frequency : undefined,
        recurrence_day: current.is_recurring ? current.recurrence_day : undefined,
        recurrence_until: current.is_recurring ? current.recurrence_until : undefined,
      });

      if (!res.success) {
        if (res.fieldErrors) {
          setFieldErrors(res.fieldErrors);
          scrollToFirstAdminError();
        }
        setToast({
          id: Date.now().toString(),
          type: 'error',
          message: res.error || 'Failed to save event.',
        });
        return;
      }

      setIsDirty(false);
      setDrawerOpen(false);
      setToast({
        id: Date.now().toString(),
        type: 'success',
        message: 'Event saved.',
      });
      router.refresh();
      if (current.id) {
        setEvents(events.map((ev) => (ev.id === current.id ? ({ ...ev, ...current } as EventItem) : ev)));
      } else {
        setEvents([{ ...current, id: Date.now().toString() } as EventItem, ...events]);
      }
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteEventAction(deleteTarget.id);
      if (!res.success) {
        setToast({
          id: Date.now().toString(),
          type: 'error',
          message: res.error || 'Delete failed.',
        });
        return;
      }
      setEvents(events.filter((ev) => ev.id !== deleteTarget.id));
      setDeleteTarget(null);
      setToast({ id: Date.now().toString(), type: 'success', message: 'Event deleted.' });
    } finally {
      setDeleting(false);
    }
  }

  async function handleAutoArchive() {
    const res = await autoArchivePastEventsAction();
    if (res.success) {
      const today = new Date().toISOString().split('T')[0];
      setEvents(
        events.map((ev) =>
          ev.date < today && ev.status === 'published' ? { ...ev, status: 'archived' } : ev
        )
      );
      setToast({
        id: Date.now().toString(),
        type: 'success',
        message: `Archived ${res.archivedCount ?? 0} past published event(s).`,
      });
    } else {
      setToast({
        id: Date.now().toString(),
        type: 'error',
        message: res.error || 'Failed to archive past events.',
      });
    }
  }

  const columns: DataTableColumn<EventItem>[] = [
    {
      key: 'title',
      header: 'Event',
      render: (ev) => (
        <div className="min-w-0">
          <p className="font-semibold text-[var(--a-ink)] truncate">{ev.title}</p>
          {ev.is_recurring && (
            <span className="text-[11px] font-medium text-[var(--a-blue-text)]">
              Recurring
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Date & Time',
      render: (ev) => (
        <div className="whitespace-nowrap">
          <p className="font-mono text-[13px] text-[var(--a-ink)]">{ev.date}</p>
          <p className="text-[12px] text-[var(--a-muted)]">
            {ev.start_time || 'TBA'}
          </p>
        </div>
      ),
    },
    {
      key: 'venue',
      header: 'Venue',
      render: (ev) => (
        <span className="text-[13px] text-[var(--a-muted)] truncate max-w-[220px] block">
          {ev.venue}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (ev) => <StatusBadge status={ev.status} />,
    },
  ];

  const actions: DataTableAction<EventItem>[] = [
    {
      label: 'Edit',
      icon: <Edit className="w-4 h-4" aria-hidden="true" />,
      onClick: openEdit,
    },
    {
      label: 'Duplicate',
      icon: <Copy className="w-4 h-4" aria-hidden="true" />,
      onClick: openDuplicate,
    },
    {
      label: 'Archive',
      icon: <Archive className="w-4 h-4" aria-hidden="true" />,
      hidden: (ev) => ev.status === 'archived',
      onClick: handleArchiveRow,
    },
    {
      label: 'Delete',
      icon: <Trash2 className="w-4 h-4" aria-hidden="true" />,
      destructive: true,
      hidden: () => userRole !== 'super_admin',
      onClick: (ev) => setDeleteTarget(ev),
    },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Events"
        description="Create, publish, schedule recurring events, and archive past dates."
        action={
          <div className="flex flex-wrap items-center gap-2.5">
            <AdminButton
              variant="secondary"
              onClick={handleAutoArchive}
              icon={<Archive className="w-4 h-4" aria-hidden="true" />}
            >
              Auto-archive past
            </AdminButton>
            <AdminButton
              variant="primary"
              onClick={openCreate}
              icon={<Plus className="w-4 h-4" aria-hidden="true" />}
            >
              Add event
            </AdminButton>
          </div>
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
        searchPlaceholder="Search events by title or venue..."
        filterChips={[
          { value: 'all', label: 'All' },
          { value: 'published', label: 'Published' },
          { value: 'draft', label: 'Draft' },
          { value: 'archived', label: 'Archived' },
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
        emptyIcon={<Calendar className="w-6 h-6 text-[var(--a-blue)]" aria-hidden="true" />}
        emptyTitle="No events found"
        emptyDescription="Try adjusting your search or filter, or add a new church event."
        emptyAction={
          <AdminButton
            variant="primary"
            onClick={openCreate}
            icon={<Plus className="w-4 h-4" aria-hidden="true" />}
          >
            Add event
          </AdminButton>
        }
      />

      {/* 480px Edit / Create Drawer with sticky footer & unsaved warning */}
      <AdminDrawer
        open={drawerOpen}
        title={current.id ? 'Edit Event' : 'Add Event'}
        subtitle={current.id ? current.title : 'Create a new church event or gathering.'}
        isDirty={isDirty}
        onClose={() => setDrawerOpen(false)}
        footer={
          <>
            <AdminButton
              variant="secondary"
              onClick={() => setDrawerOpen(false)}
              disabled={saving}
            >
              Cancel
            </AdminButton>
            <AdminButton type="submit" form="event-editor-form" variant="primary" loading={saving}>
              Save event
            </AdminButton>
          </>
        }
      >
        <form id="event-editor-form" onSubmit={handleSave} noValidate className="space-y-6">
          <AdminFormSection title="Event Details">
            <AdminField label="Event Title" htmlFor="ev-title" required error={fieldErrors.title}>
              <input
                id="ev-title"
                required
                value={current.title || ''}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder="e.g. Monthly Night of Worship"
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField
              label="URL Slug"
              htmlFor="ev-slug"
              helper="Leave blank to auto-generate from the title."
              error={fieldErrors.slug}
            >
              <input
                id="ev-slug"
                value={current.slug || ''}
                onChange={(e) => updateField('slug', e.target.value)}
                placeholder="night-of-worship"
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField label="Description" htmlFor="ev-desc" required error={fieldErrors.description}>
              <textarea
                id="ev-desc"
                required
                rows={4}
                value={current.description || ''}
                onChange={(e) => updateField('description', e.target.value)}
                placeholder="Describe what visitors can expect..."
                className={ADMIN_TEXTAREA_CLASS}
              />
            </AdminField>
          </AdminFormSection>

          <AdminFormSection title="Date, Time & Venue">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <AdminField label="Date" htmlFor="ev-date" required error={fieldErrors.date}>
                <input
                  id="ev-date"
                  type="date"
                  required
                  value={current.date || ''}
                  onChange={(e) => updateField('date', e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                />
              </AdminField>
              <AdminField label="Start Time" htmlFor="ev-start" error={fieldErrors.start_time}>
                <input
                  id="ev-start"
                  type="time"
                  value={current.start_time || ''}
                  onChange={(e) => updateField('start_time', e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                />
              </AdminField>
              <AdminField label="End Time" htmlFor="ev-end" error={fieldErrors.end_time}>
                <input
                  id="ev-end"
                  type="time"
                  value={current.end_time || ''}
                  onChange={(e) => updateField('end_time', e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                />
              </AdminField>
            </div>

            <AdminField label="Venue" htmlFor="ev-venue" required error={fieldErrors.venue}>
              <input
                id="ev-venue"
                required
                value={current.venue || ''}
                onChange={(e) => updateField('venue', e.target.value)}
                placeholder="Main Auditorium, Edgware"
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>
          </AdminFormSection>

          <AdminFormSection title="Image & Links">
            <MediaPicker
              label="Event Cover Image"
              value={current.image_url || ''}
              altValue={current.image_alt || ''}
              altError={fieldErrors.image_alt}
              onChange={(url, alt) => {
                setCurrent((prev) => ({
                  ...prev,
                  image_url: url,
                  image_alt: alt || prev.image_alt,
                }));
                setFieldErrors((prev) => {
                  const next = { ...prev };
                  delete next.image_alt;
                  return next;
                });
                setIsDirty(true);
              }}
            />

            <AdminField label="External Registration URL" htmlFor="ev-reg">
              <input
                id="ev-reg"
                type="url"
                value={current.registration_url || ''}
                onChange={(e) => updateField('registration_url', e.target.value)}
                placeholder="https://..."
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField
              label="Online Join Link (optional)"
              htmlFor="ev-online"
              helper="Optional livestream or Zoom link. Never paste passcodes."
            >
              <input
                id="ev-online"
                type="url"
                value={current.online_link || ''}
                onChange={(e) => updateField('online_link', e.target.value)}
                placeholder="https://..."
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>
          </AdminFormSection>

          <AdminFormSection title="Publishing & Recurrence">
            <AdminField label="Status" htmlFor="ev-status">
              <select
                id="ev-status"
                value={current.status || 'draft'}
                onChange={(e) =>
                  updateField('status', e.target.value as 'draft' | 'published' | 'archived')
                }
                className={ADMIN_SELECT_CLASS}
              >
                <option value="draft">Draft (hidden from public)</option>
                <option value="published">Published (live on website)</option>
                <option value="archived">Archived</option>
              </select>
            </AdminField>

            <label className="flex items-center gap-2.5 text-[14px] font-medium text-[var(--a-ink)] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(current.is_recurring)}
                onChange={(e) => updateField('is_recurring', e.target.checked)}
                className="w-4 h-4 rounded border-[var(--a-border)] text-[var(--a-primary)]"
              />
              <span>This is a recurring event</span>
            </label>

            {current.is_recurring && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-[10px] bg-[var(--a-bg)] border border-[var(--a-border)]">
                <AdminField label="Frequency" htmlFor="ev-freq">
                  <select
                    id="ev-freq"
                    value={current.recurrence_frequency || 'weekly'}
                    onChange={(e) =>
                      updateField('recurrence_frequency', e.target.value as 'weekly' | 'monthly')
                    }
                    className={ADMIN_SELECT_CLASS}
                  >
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </AdminField>
                <AdminField label="Day" htmlFor="ev-rday">
                  <input
                    id="ev-rday"
                    value={current.recurrence_day || ''}
                    onChange={(e) => updateField('recurrence_day', e.target.value)}
                    placeholder="Sunday"
                    className={ADMIN_INPUT_CLASS}
                  />
                </AdminField>
                <AdminField label="Until" htmlFor="ev-until">
                  <input
                    id="ev-until"
                    type="date"
                    value={current.recurrence_until || ''}
                    onChange={(e) => updateField('recurrence_until', e.target.value)}
                    className={ADMIN_INPUT_CLASS}
                  />
                </AdminField>
              </div>
            )}
          </AdminFormSection>
        </form>
      </AdminDrawer>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.title}"?`}
        description={`This will permanently remove "${deleteTarget?.title}" from the events calendar. This action cannot be undone.`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <AdminToast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
