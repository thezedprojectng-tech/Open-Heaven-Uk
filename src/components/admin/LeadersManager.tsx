'use client';

import React, { useState, useMemo } from 'react';
import { Plus, Trash2, Edit, UserCheck } from 'lucide-react';
import { Leader, Role } from '@/types';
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
import { saveLeaderAction, deleteLeaderAction } from '@/lib/actions/admin';
import { scrollToFirstAdminError } from '@/lib/validation/admin-errors';

const PAGE_SIZE = 10;

const EMPTY_LEADER: Partial<Leader> = {
  name: '',
  role: '',
  bio: '',
  photo_url: '',
  photo_alt: 'Portrait of church leader',
  display_order: 1,
  is_active: true,
};

export function LeadersManager({
  initialLeaders,
  userRole,
}: {
  initialLeaders: Leader[];
  userRole: Role;
}) {
  const [leaders, setLeaders] = useState<Leader[]>(initialLeaders);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [current, setCurrent] = useState<Partial<Leader>>(EMPTY_LEADER);
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'draft'>('all');
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<Leader | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return leaders.filter((l) => {
      const matchesSearch =
        l.name.toLowerCase().includes(q) || l.role.toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && l.is_active) ||
        (statusFilter === 'draft' && !l.is_active);
      return matchesSearch && matchesStatus;
    });
  }, [leaders, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function updateField<K extends keyof Leader>(key: K, value: Leader[K]) {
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
    setCurrent({ ...EMPTY_LEADER, display_order: leaders.length + 1 });
    setFieldErrors({});
    setIsDirty(false);
    setDrawerOpen(true);
  }

  function openEdit(l: Leader) {
    setCurrent(l);
    setFieldErrors({});
    setIsDirty(false);
    setDrawerOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    setSaving(true);
    try {
      const res = await saveLeaderAction({
        id: current.id,
        name: current.name || '',
        role: current.role || '',
        bio: current.bio || '',
        photo_url: current.photo_url || '',
        photo_alt: current.photo_alt || '',
        display_order: Number(current.display_order || 0),
        is_active: current.is_active !== false,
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
        setLeaders(leaders.map((l) => (l.id === current.id ? ({ ...l, ...current } as Leader) : l)));
      } else {
        setLeaders([...leaders, { ...current, id: Date.now().toString() } as Leader]);
      }
      setIsDirty(false);
      setDrawerOpen(false);
      setToast({ id: Date.now().toString(), type: 'success', message: 'Leader saved.' });
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteLeaderAction(deleteTarget.id);
      if (!res.success) {
        setToast({ id: Date.now().toString(), type: 'error', message: res.error || 'Delete failed.' });
        return;
      }
      setLeaders(leaders.filter((l) => l.id !== deleteTarget.id));
      setDeleteTarget(null);
      setToast({ id: Date.now().toString(), type: 'success', message: 'Leader deleted.' });
    } finally {
      setDeleting(false);
    }
  }

  const columns: DataTableColumn<Leader>[] = [
    {
      key: 'name',
      header: 'Name',
      render: (l) => (
        <div className="min-w-0">
          <p className="font-semibold text-[var(--a-ink)] truncate">{l.name}</p>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (l) => <span className="text-[13px] text-[var(--a-muted)]">{l.role}</span>,
    },
    {
      key: 'order',
      header: 'Order',
      render: (l) => (
        <span className="font-mono text-[13px] text-[var(--a-muted)]">{l.display_order}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (l) => (
        <StatusBadge
          status={l.is_active ? 'Published' : 'Draft'}
          variant={l.is_active ? 'published' : 'draft'}
        />
      ),
    },
  ];

  const actions: DataTableAction<Leader>[] = [
    { label: 'Edit', icon: <Edit className="w-4 h-4" aria-hidden="true" />, onClick: openEdit },
    {
      label: 'Delete',
      icon: <Trash2 className="w-4 h-4" aria-hidden="true" />,
      destructive: true,
      hidden: () => userRole !== 'super_admin',
      onClick: (l) => setDeleteTarget(l),
    },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Leaders & Team"
        description="Manage pastoral team profiles, bios, and portraits via the Media Library."
        action={
          <AdminButton
            variant="primary"
            onClick={openCreate}
            icon={<Plus className="w-4 h-4" aria-hidden="true" />}
          >
            Add leader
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
        searchPlaceholder="Search leaders by name or role..."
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
        emptyIcon={<UserCheck className="w-6 h-6 text-[var(--a-teal)]" aria-hidden="true" />}
        emptyTitle="No leaders found"
        emptyDescription="Add pastoral leaders and ministry heads to display on the About page."
        emptyAction={
          <AdminButton
            variant="primary"
            onClick={openCreate}
            icon={<Plus className="w-4 h-4" aria-hidden="true" />}
          >
            Add leader
          </AdminButton>
        }
      />

      <AdminDrawer
        open={drawerOpen}
        title={current.id ? 'Edit Leader' : 'Add Leader'}
        subtitle={current.id ? current.name : 'Add a pastoral team member.'}
        isDirty={isDirty}
        onClose={() => setDrawerOpen(false)}
        footer={
          <>
            <AdminButton variant="secondary" onClick={() => setDrawerOpen(false)} disabled={saving}>
              Cancel
            </AdminButton>
            <AdminButton type="submit" form="leader-form" variant="primary" loading={saving}>
              Save leader
            </AdminButton>
          </>
        }
      >
        <form id="leader-form" onSubmit={handleSave} noValidate className="space-y-6">
          <AdminFormSection title="Profile">
            <AdminField label="Full Name" htmlFor="ld-name" required error={fieldErrors.name}>
              <input
                id="ld-name"
                required
                value={current.name || ''}
                onChange={(e) => updateField('name', e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField label="Role / Title" htmlFor="ld-role" required error={fieldErrors.role}>
              <input
                id="ld-role"
                required
                value={current.role || ''}
                onChange={(e) => updateField('role', e.target.value)}
                placeholder="e.g. Senior Pastor"
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField label="Short Bio" htmlFor="ld-bio" required error={fieldErrors.bio}>
              <textarea
                id="ld-bio"
                required
                rows={4}
                value={current.bio || ''}
                onChange={(e) => updateField('bio', e.target.value)}
                className={ADMIN_TEXTAREA_CLASS}
              />
            </AdminField>
          </AdminFormSection>

          <AdminFormSection title="Portrait & Display">
            <MediaPicker
              label="Portrait Photo"
              value={current.photo_url || ''}
              altValue={current.photo_alt || ''}
              altError={fieldErrors.photo_alt}
              onChange={(url, alt) => {
                setCurrent((prev) => ({
                  ...prev,
                  photo_url: url,
                  photo_alt: alt || prev.photo_alt,
                }));
                setFieldErrors((prev) => {
                  const next = { ...prev };
                  delete next.photo_alt;
                  return next;
                });
                setIsDirty(true);
              }}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
              <AdminField label="Display Order" htmlFor="ld-order">
                <input
                  id="ld-order"
                  type="number"
                  min={0}
                  value={current.display_order ?? 1}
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
        description={`This will permanently remove "${deleteTarget?.name}" from the leadership team.`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <AdminToast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
