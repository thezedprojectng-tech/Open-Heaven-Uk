'use client';

import React, { useState, useMemo } from 'react';
import { Plus, Trash2, Edit, Copy, Layers } from 'lucide-react';
import { Ministry, Role } from '@/types';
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
  ADMIN_TEXTAREA_CLASS,
} from '@/components/admin/AdminField';
import { MediaPicker } from '@/components/admin/MediaPicker';
import { saveMinistryAction, deleteMinistryAction } from '@/lib/actions/admin';
import { scrollToFirstAdminError } from '@/lib/validation/admin-errors';

const PAGE_SIZE = 10;

const EMPTY_MINISTRY: Partial<Ministry> = {
  name: '',
  slug: '',
  description: '',
  times: '',
  location: '',
  leader_name: '',
  contact_email: '',
  image_url: '',
  image_alt: 'Ministry banner',
  is_active: true,
  display_order: 1,
};

export function MinistriesManager({
  initialMinistries,
  userRole,
}: {
  initialMinistries: Ministry[];
  userRole: Role;
}) {
  const [ministries, setMinistries] = useState<Ministry[]>(initialMinistries);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [current, setCurrent] = useState<Partial<Ministry>>(EMPTY_MINISTRY);
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'draft'>('all');
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<Ministry | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return ministries.filter((m) => {
      const matchesSearch =
        m.name.toLowerCase().includes(q) || m.location.toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && m.is_active) ||
        (statusFilter === 'draft' && !m.is_active);
      return matchesSearch && matchesStatus;
    });
  }, [ministries, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function updateField<K extends keyof Ministry>(key: K, value: Ministry[K]) {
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
    setCurrent({ ...EMPTY_MINISTRY, display_order: ministries.length + 1 });
    setFieldErrors({});
    setIsDirty(false);
    setDrawerOpen(true);
  }

  function openEdit(m: Ministry) {
    setCurrent(m);
    setFieldErrors({});
    setIsDirty(false);
    setDrawerOpen(true);
  }

  function openDuplicate(m: Ministry) {
    setCurrent({
      ...m,
      id: undefined,
      name: `${m.name} (Copy)`,
      slug: `${m.slug}-copy`,
      is_active: false,
    });
    setIsDirty(true);
    setDrawerOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    setSaving(true);
    try {
      const res = await saveMinistryAction({
        id: current.id,
        name: current.name || '',
        slug: current.slug || '',
        description: current.description || '',
        times: current.times || '',
        location: current.location || '',
        leader_name: current.leader_name || '',
        contact_email: current.contact_email || '',
        image_url: current.image_url || '',
        image_alt: current.image_alt || '',
        is_active: current.is_active !== false,
        display_order: Number(current.display_order || 0),
      });
      if (!res.success) {
        if (res.fieldErrors) {
          setFieldErrors(res.fieldErrors);
          scrollToFirstAdminError();
        }
        setToast({ id: Date.now().toString(), type: 'error', message: res.error || 'Save failed.' });
        return;
      }
      if (current.id) {
        setMinistries(
          ministries.map((m) => (m.id === current.id ? ({ ...m, ...current } as Ministry) : m))
        );
      } else {
        setMinistries([...ministries, { ...current, id: Date.now().toString() } as Ministry]);
      }
      setIsDirty(false);
      setDrawerOpen(false);
      setToast({ id: Date.now().toString(), type: 'success', message: 'Ministry saved.' });
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteMinistryAction(deleteTarget.id);
      if (!res.success) {
        setToast({ id: Date.now().toString(), type: 'error', message: res.error || 'Delete failed.' });
        return;
      }
      setMinistries(ministries.filter((m) => m.id !== deleteTarget.id));
      setDeleteTarget(null);
      setToast({ id: Date.now().toString(), type: 'success', message: 'Ministry deleted.' });
    } finally {
      setDeleting(false);
    }
  }

  const columns: DataTableColumn<Ministry>[] = [
    {
      key: 'name',
      header: 'Ministry',
      render: (m) => (
        <div className="min-w-0">
          <p className="font-semibold text-[var(--a-ink)] truncate">{m.name}</p>
          {m.leader_name && (
            <p className="text-[12px] text-[var(--a-muted)] truncate">Led by {m.leader_name}</p>
          )}
        </div>
      ),
    },
    {
      key: 'times',
      header: 'Schedule',
      render: (m) => (
        <span className="text-[13px] text-[var(--a-ink)]">{m.times || 'TBA'}</span>
      ),
    },
    {
      key: 'location',
      header: 'Location',
      render: (m) => (
        <span className="text-[13px] text-[var(--a-muted)]">{m.location || 'Main Church'}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (m) => (
        <StatusBadge
          status={m.is_active ? 'Published' : 'Draft'}
          variant={m.is_active ? 'published' : 'draft'}
        />
      ),
    },
  ];

  const actions: DataTableAction<Ministry>[] = [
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
      label: 'Delete',
      icon: <Trash2 className="w-4 h-4" aria-hidden="true" />,
      destructive: true,
      hidden: () => userRole !== 'super_admin',
      onClick: (m) => setDeleteTarget(m),
    },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Ministries"
        description="Manage church ministries, meeting times, leaders, and cover images."
        action={
          <AdminButton
            variant="primary"
            onClick={openCreate}
            icon={<Plus className="w-4 h-4" aria-hidden="true" />}
          >
            Add ministry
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
        searchPlaceholder="Search ministries by name or location..."
        filterChips={[
          { value: 'all', label: 'All' },
          { value: 'active', label: 'Published' },
          { value: 'draft', label: 'Draft' },
        ]}
        activeFilter={statusFilter}
        onFilterChange={(val) => {
          setStatusFilter(val as typeof statusFilter);
          setPage(1);
        }}
        page={page}
        totalPages={totalPages}
        totalCount={filtered.length}
        onPageChange={setPage}
        emptyIcon={<Layers className="w-6 h-6 text-[var(--a-primary)]" aria-hidden="true" />}
        emptyTitle="No ministries found"
        emptyDescription="Add a ministry so visitors can discover ways to get involved."
        emptyAction={
          <AdminButton
            variant="primary"
            onClick={openCreate}
            icon={<Plus className="w-4 h-4" aria-hidden="true" />}
          >
            Add ministry
          </AdminButton>
        }
      />

      <AdminDrawer
        open={drawerOpen}
        title={current.id ? 'Edit Ministry' : 'Add Ministry'}
        subtitle={current.id ? current.name : 'Create a new church ministry.'}
        isDirty={isDirty}
        onClose={() => setDrawerOpen(false)}
        footer={
          <>
            <AdminButton variant="secondary" onClick={() => setDrawerOpen(false)} disabled={saving}>
              Cancel
            </AdminButton>
            <AdminButton type="submit" form="ministry-form" variant="primary" loading={saving}>
              Save ministry
            </AdminButton>
          </>
        }
      >
        <form id="ministry-form" onSubmit={handleSave} noValidate className="space-y-6">
          <AdminFormSection title="Ministry Details">
            <AdminField label="Ministry Name" htmlFor="min-name" required error={fieldErrors.name}>
              <input
                id="min-name"
                required
                value={current.name || ''}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="e.g. Women of Grace"
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField
              label="URL Slug"
              htmlFor="min-slug"
              helper="Leave blank to auto-generate from name."
              error={fieldErrors.slug}
            >
              <input
                id="min-slug"
                value={current.slug || ''}
                onChange={(e) => updateField('slug', e.target.value)}
                placeholder="women-of-grace"
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField label="Description" htmlFor="min-desc" required error={fieldErrors.description}>
              <textarea
                id="min-desc"
                required
                rows={4}
                value={current.description || ''}
                onChange={(e) => updateField('description', e.target.value)}
                className={ADMIN_TEXTAREA_CLASS}
              />
            </AdminField>
          </AdminFormSection>

          <AdminFormSection title="Schedule & Leadership">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <AdminField label="Meeting Times" htmlFor="min-times" required error={fieldErrors.times}>
                <input
                  id="min-times"
                  required
                  value={current.times || ''}
                  onChange={(e) => updateField('times', e.target.value)}
                  placeholder="First Saturday, 10:00 AM"
                  className={ADMIN_INPUT_CLASS}
                />
              </AdminField>
              <AdminField label="Location" htmlFor="min-loc" required error={fieldErrors.location}>
                <input
                  id="min-loc"
                  required
                  value={current.location || ''}
                  onChange={(e) => updateField('location', e.target.value)}
                  placeholder="Main Sanctuary"
                  className={ADMIN_INPUT_CLASS}
                />
              </AdminField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <AdminField label="Leader Name" htmlFor="min-leader" error={fieldErrors.leader_name}>
                <input
                  id="min-leader"
                  value={current.leader_name || ''}
                  onChange={(e) => updateField('leader_name', e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                />
              </AdminField>
              <AdminField label="Contact Email" htmlFor="min-email" error={fieldErrors.contact_email}>
                <input
                  id="min-email"
                  type="email"
                  value={current.contact_email || ''}
                  onChange={(e) => updateField('contact_email', e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                />
              </AdminField>
            </div>
          </AdminFormSection>

          <AdminFormSection title="Media & Visibility">
            <MediaPicker
              label="Ministry Cover Image"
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
              <AdminField label="Display Order" htmlFor="min-order">
                <input
                  id="min-order"
                  type="number"
                  min={0}
                  value={current.display_order ?? 0}
                  onChange={(e) => updateField('display_order', Number(e.target.value))}
                  className={ADMIN_INPUT_CLASS}
                />
              </AdminField>
              <label className="flex items-center gap-2.5 text-[14px] font-medium text-[var(--a-ink)] pt-5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={current.is_active !== false}
                  onChange={(e) => updateField('is_active', e.target.checked)}
                  className="w-4 h-4 rounded border-[var(--a-border)] text-[var(--a-primary)]"
                />
                <span>Published on website</span>
              </label>
            </div>
          </AdminFormSection>
        </form>
      </AdminDrawer>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.name}"?`}
        description={`This will permanently remove "${deleteTarget?.name}" from the ministries directory.`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <AdminToast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
