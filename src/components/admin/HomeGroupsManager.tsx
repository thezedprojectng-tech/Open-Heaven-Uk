'use client';

import React, { useState, useMemo } from 'react';
import { Plus, Trash2, Edit, Copy, Users2 } from 'lucide-react';
import { HomeGroup, Role } from '@/types';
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
import { saveHomeGroupAction, deleteHomeGroupAction } from '@/lib/actions/admin';
import { scrollToFirstAdminError } from '@/lib/validation/admin-errors';

const PAGE_SIZE = 10;

const EMPTY_GROUP: Partial<HomeGroup> = {
  name: '',
  area: '',
  day_of_week: 'Tuesday',
  meeting_time: '19:30',
  leader_name: '',
  leader_email: '',
  virtual_instructions: '',
  is_active: true,
  description: '',
};

export function HomeGroupsManager({
  initialGroups,
  userRole,
}: {
  initialGroups: HomeGroup[];
  userRole: Role;
}) {
  const [groups, setGroups] = useState<HomeGroup[]>(initialGroups);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [current, setCurrent] = useState<Partial<HomeGroup>>(EMPTY_GROUP);
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'draft'>('all');
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<HomeGroup | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return groups.filter((g) => {
      const matchesSearch =
        g.name.toLowerCase().includes(q) ||
        g.area.toLowerCase().includes(q) ||
        g.leader_name.toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && g.is_active) ||
        (statusFilter === 'draft' && !g.is_active);
      return matchesSearch && matchesStatus;
    });
  }, [groups, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function updateField<K extends keyof HomeGroup>(key: K, value: HomeGroup[K]) {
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
    setCurrent(EMPTY_GROUP);
    setFieldErrors({});
    setIsDirty(false);
    setDrawerOpen(true);
  }

  function openEdit(g: HomeGroup) {
    setCurrent(g);
    setFieldErrors({});
    setIsDirty(false);
    setDrawerOpen(true);
  }

  function openDuplicate(g: HomeGroup) {
    setCurrent({ ...g, id: undefined, name: `${g.name} (Copy)`, is_active: false });
    setIsDirty(true);
    setDrawerOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    setSaving(true);
    try {
      const res = await saveHomeGroupAction({
        id: current.id,
        name: current.name || '',
        area: current.area || '',
        day_of_week: current.day_of_week || 'Tuesday',
        meeting_time: current.meeting_time || '19:30',
        leader_name: current.leader_name || '',
        leader_email: current.leader_email || '',
        virtual_instructions: current.virtual_instructions || '',
        is_active: current.is_active !== false,
        description: current.description || '',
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
        setGroups(groups.map((g) => (g.id === current.id ? ({ ...g, ...current } as HomeGroup) : g)));
      } else {
        setGroups([...groups, { ...current, id: Date.now().toString() } as HomeGroup]);
      }
      setIsDirty(false);
      setDrawerOpen(false);
      setToast({ id: Date.now().toString(), type: 'success', message: 'Home group saved.' });
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteHomeGroupAction(deleteTarget.id);
      if (!res.success) {
        setToast({ id: Date.now().toString(), type: 'error', message: res.error || 'Delete failed.' });
        return;
      }
      setGroups(groups.filter((g) => g.id !== deleteTarget.id));
      setDeleteTarget(null);
      setToast({ id: Date.now().toString(), type: 'success', message: 'Home group deleted.' });
    } finally {
      setDeleting(false);
    }
  }

  const columns: DataTableColumn<HomeGroup>[] = [
    {
      key: 'name',
      header: 'Group Name',
      render: (g) => (
        <div className="min-w-0">
          <p className="font-semibold text-[var(--a-ink)] truncate">{g.name}</p>
          <p className="text-[12px] text-[var(--a-muted)] truncate">{g.area}</p>
        </div>
      ),
    },
    {
      key: 'schedule',
      header: 'Schedule',
      render: (g) => (
        <span className="text-[13px] text-[var(--a-ink)] whitespace-nowrap">
          {g.day_of_week}s at {g.meeting_time}
        </span>
      ),
    },
    {
      key: 'leader',
      header: 'Leader',
      render: (g) => <span className="text-[13px] text-[var(--a-muted)]">{g.leader_name}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (g) => (
        <StatusBadge
          status={g.is_active ? 'Published' : 'Draft'}
          variant={g.is_active ? 'published' : 'draft'}
        />
      ),
    },
  ];

  const actions: DataTableAction<HomeGroup>[] = [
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
      onClick: (g) => setDeleteTarget(g),
    },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Home Groups"
        description="Area-only privacy enforced (street addresses and postcodes rejected). Leader emails stay private."
        action={
          <AdminButton
            variant="primary"
            onClick={openCreate}
            icon={<Plus className="w-4 h-4" aria-hidden="true" />}
          >
            Add home group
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
        searchPlaceholder="Search by group name, area, or leader..."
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
        emptyIcon={<Users2 className="w-6 h-6 text-[var(--a-green)]" aria-hidden="true" />}
        emptyTitle="No home groups found"
        emptyDescription="Add a home group so members can find fellowship in their local area."
        emptyAction={
          <AdminButton
            variant="primary"
            onClick={openCreate}
            icon={<Plus className="w-4 h-4" aria-hidden="true" />}
          >
            Add home group
          </AdminButton>
        }
      />

      <AdminDrawer
        open={drawerOpen}
        title={current.id ? 'Edit Home Group' : 'Add Home Group'}
        subtitle={current.id ? current.name : 'Create a local fellowship group.'}
        isDirty={isDirty}
        onClose={() => setDrawerOpen(false)}
        footer={
          <>
            <AdminButton variant="secondary" onClick={() => setDrawerOpen(false)} disabled={saving}>
              Cancel
            </AdminButton>
            <AdminButton type="submit" form="homegroup-form" variant="primary" loading={saving}>
              Save home group
            </AdminButton>
          </>
        }
      >
        <form id="homegroup-form" onSubmit={handleSave} noValidate className="space-y-6">
          <AdminFormSection title="Group & Area">
            <AdminField label="Group Name" htmlFor="hg-name" required error={fieldErrors.name}>
              <input
                id="hg-name"
                required
                value={current.name || ''}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="e.g. Edgware Central Fellowship"
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField
              label="Area / Neighbourhood"
              htmlFor="hg-area"
              required
              helper="Area name only (e.g. Edgware, Mill Hill, Hendon). No street addresses or postcodes."
              error={fieldErrors.area}
            >
              <input
                id="hg-area"
                required
                value={current.area || ''}
                onChange={(e) => updateField('area', e.target.value)}
                placeholder="Edgware & Burnt Oak"
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <AdminField label="Day of Week" htmlFor="hg-day" required error={fieldErrors.day_of_week}>
                <select
                  id="hg-day"
                  value={current.day_of_week || 'Tuesday'}
                  onChange={(e) => updateField('day_of_week', e.target.value)}
                  className={ADMIN_SELECT_CLASS}
                >
                  {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(
                    (day) => (
                      <option key={day} value={day}>
                        {day}
                      </option>
                    )
                  )}
                </select>
              </AdminField>
              <AdminField label="Meeting Time" htmlFor="hg-time" required error={fieldErrors.meeting_time}>
                <input
                  id="hg-time"
                  required
                  value={current.meeting_time || ''}
                  onChange={(e) => updateField('meeting_time', e.target.value)}
                  placeholder="19:30"
                  className={ADMIN_INPUT_CLASS}
                />
              </AdminField>
            </div>
          </AdminFormSection>

          <AdminFormSection title="Leadership (Private)">
            <AdminField label="Leader Name" htmlFor="hg-leader" required error={fieldErrors.leader_name}>
              <input
                id="hg-leader"
                required
                value={current.leader_name || ''}
                onChange={(e) => updateField('leader_name', e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <AdminField
              label="Leader Email (private)"
              htmlFor="hg-email"
              helper="Never shown on the public website."
              error={fieldErrors.leader_email}
            >
              <input
                id="hg-email"
                type="email"
                value={current.leader_email || ''}
                onChange={(e) => updateField('leader_email', e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>
          </AdminFormSection>

          <AdminFormSection title="Description & Visibility">
            <AdminField label="Description" htmlFor="hg-desc">
              <textarea
                id="hg-desc"
                rows={3}
                value={current.description || ''}
                onChange={(e) => updateField('description', e.target.value)}
                className={ADMIN_TEXTAREA_CLASS}
              />
            </AdminField>

            <AdminField label="Online / Join Instructions" htmlFor="hg-virt">
              <input
                id="hg-virt"
                value={current.virtual_instructions || ''}
                onChange={(e) => updateField('virtual_instructions', e.target.value)}
                placeholder="Optional note for online attendees"
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <label className="flex items-center gap-2.5 text-[14px] font-medium text-[var(--a-ink)] cursor-pointer">
              <input
                type="checkbox"
                checked={current.is_active !== false}
                onChange={(e) => updateField('is_active', e.target.checked)}
                className="w-4 h-4 rounded border-[var(--a-border)] text-[var(--a-primary)]"
              />
              <span>Published on website</span>
            </label>
          </AdminFormSection>
        </form>
      </AdminDrawer>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.name}"?`}
        description={`This will permanently remove "${deleteTarget?.name}" from Home Groups.`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <AdminToast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
