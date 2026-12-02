'use client';

import React, { useState, useMemo } from 'react';
import { Plus, Trash2, Edit, Shield, Baby } from 'lucide-react';
import { YoungSaintsClass, Role } from '@/types';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { AdminButton } from '@/components/admin/AdminButton';
import { DataTable, DataTableColumn, DataTableAction } from '@/components/admin/DataTable';
import { AdminDrawer, ConfirmDialog } from '@/components/admin/AdminDrawer';
import { AdminToast, ToastMessage } from '@/components/admin/AdminToast';
import {
  AdminField,
  AdminFormSection,
  ADMIN_INPUT_CLASS,
  ADMIN_TEXTAREA_CLASS,
} from '@/components/admin/AdminField';
import {
  saveYoungSaintsClassAction,
  deleteYoungSaintsClassAction,
  updateSafeguardingLeadAction,
} from '@/lib/actions/admin';
import { scrollToFirstAdminError } from '@/lib/validation/admin-errors';

const EMPTY_CLASS: Partial<YoungSaintsClass> = {
  name: '',
  age_range: '',
  time: '10:45 - 12:30',
  room: '',
  leader_name: '',
  description: '',
  display_order: 1,
};

export function YoungSaintsManager({
  initialClasses,
  initialLeadName,
  initialLeadEmail,
  userRole,
}: {
  initialClasses: YoungSaintsClass[];
  initialLeadName: string;
  initialLeadEmail: string;
  userRole: Role;
}) {
  const [classes, setClasses] = useState<YoungSaintsClass[]>(initialClasses);
  const [leadName, setLeadName] = useState(initialLeadName);
  const [leadEmail, setLeadEmail] = useState(initialLeadEmail);
  const [savingLead, setSavingLead] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [current, setCurrent] = useState<Partial<YoungSaintsClass>>(EMPTY_CLASS);
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<YoungSaintsClass | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return classes.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.age_range.toLowerCase().includes(q) ||
        c.room.toLowerCase().includes(q)
    );
  }, [classes, search]);

  function updateField<K extends keyof YoungSaintsClass>(key: K, value: YoungSaintsClass[K]) {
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
    setCurrent({ ...EMPTY_CLASS, display_order: classes.length + 1 });
    setFieldErrors({});
    setIsDirty(false);
    setDrawerOpen(true);
  }

  function openEdit(c: YoungSaintsClass) {
    setCurrent(c);
    setFieldErrors({});
    setIsDirty(false);
    setDrawerOpen(true);
  }

  async function handleSaveClass(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    setSaving(true);
    try {
      const res = await saveYoungSaintsClassAction({
        id: current.id,
        name: current.name || '',
        age_range: current.age_range || '',
        time: current.time || '',
        room: current.room || '',
        leader_name: current.leader_name || '',
        description: current.description || '',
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
        setClasses(
          classes.map((c) => (c.id === current.id ? ({ ...c, ...current } as YoungSaintsClass) : c))
        );
      } else {
        setClasses([...classes, { ...current, id: Date.now().toString() } as YoungSaintsClass]);
      }
      setIsDirty(false);
      setDrawerOpen(false);
      setToast({ id: Date.now().toString(), type: 'success', message: 'Class saved.' });
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteYoungSaintsClassAction(deleteTarget.id);
      if (!res.success) {
        setToast({ id: Date.now().toString(), type: 'error', message: res.error || 'Delete failed.' });
        return;
      }
      setClasses(classes.filter((c) => c.id !== deleteTarget.id));
      setDeleteTarget(null);
      setToast({ id: Date.now().toString(), type: 'success', message: 'Class deleted.' });
    } finally {
      setDeleting(false);
    }
  }

  async function handleSaveLead(e: React.FormEvent) {
    e.preventDefault();
    setSavingLead(true);
    try {
      const res = await updateSafeguardingLeadAction(leadName, leadEmail);
      if (!res.success) {
        setToast({ id: Date.now().toString(), type: 'error', message: res.error || 'Update failed.' });
        return;
      }
      setToast({ id: Date.now().toString(), type: 'success', message: 'Safeguarding lead updated.' });
    } finally {
      setSavingLead(false);
    }
  }

  const columns: DataTableColumn<YoungSaintsClass>[] = [
    {
      key: 'name',
      header: 'Class Name',
      render: (c) => <span className="font-semibold text-[var(--a-ink)]">{c.name}</span>,
    },
    {
      key: 'age',
      header: 'Age Range',
      render: (c) => (
        <span className="px-2.5 py-0.5 rounded-full text-[12px] font-semibold bg-[var(--a-amber-soft)] text-[var(--a-amber-text)]">
          {c.age_range}
        </span>
      ),
    },
    {
      key: 'room',
      header: 'Room & Time',
      render: (c) => (
        <span className="text-[13px] text-[var(--a-muted)]">
          {c.room} &middot; {c.time}
        </span>
      ),
    },
    {
      key: 'leader',
      header: 'Leader',
      render: (c) => <span className="text-[13px] text-[var(--a-ink)]">{c.leader_name || '—'}</span>,
    },
  ];

  const actions: DataTableAction<YoungSaintsClass>[] = [
    { label: 'Edit', icon: <Edit className="w-4 h-4" aria-hidden="true" />, onClick: openEdit },
    {
      label: 'Delete',
      icon: <Trash2 className="w-4 h-4" aria-hidden="true" />,
      destructive: true,
      hidden: () => userRole !== 'super_admin',
      onClick: (c) => setDeleteTarget(c),
    },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Young Saints"
        description="Manage children & youth classes and Designated Safeguarding Lead contact details."
        action={
          <AdminButton
            variant="primary"
            onClick={openCreate}
            icon={<Plus className="w-4 h-4" aria-hidden="true" />}
          >
            Add class
          </AdminButton>
        }
      />

      {/* Safeguarding Lead Card */}
      <form onSubmit={handleSaveLead} className="admin-card p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-[8px] bg-[var(--a-teal-soft)] text-[var(--a-teal)] flex items-center justify-center">
            <Shield className="w-4 h-4" aria-hidden="true" />
          </span>
          <h2 className="text-[16px] font-semibold text-[var(--a-ink)]">
            Designated Safeguarding Lead (DSL)
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <AdminField label="DSL Name" htmlFor="dsl-name" required>
            <input
              id="dsl-name"
              required
              disabled={userRole !== 'super_admin'}
              value={leadName}
              onChange={(e) => setLeadName(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>
          <AdminField label="DSL Email" htmlFor="dsl-email" required>
            <input
              id="dsl-email"
              type="email"
              required
              disabled={userRole !== 'super_admin'}
              value={leadEmail}
              onChange={(e) => setLeadEmail(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>
          {userRole === 'super_admin' ? (
            <AdminButton type="submit" variant="secondary" loading={savingLead}>
              Save safeguarding lead
            </AdminButton>
          ) : (
            <p className="text-[12px] text-[var(--a-muted)] pb-2">
              Only Super Administrators can update the Designated Safeguarding Lead.
            </p>
          )}
        </div>
      </form>

      <DataTable
        rows={filtered}
        columns={columns}
        actions={actions}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search classes by name, age, or room..."
        emptyIcon={<Baby className="w-6 h-6 text-[var(--a-amber)]" aria-hidden="true" />}
        emptyTitle="No classes found"
        emptyDescription="Add age-group classes for children and youth."
        emptyAction={
          <AdminButton
            variant="primary"
            onClick={openCreate}
            icon={<Plus className="w-4 h-4" aria-hidden="true" />}
          >
            Add class
          </AdminButton>
        }
      />

      <AdminDrawer
        open={drawerOpen}
        title={current.id ? 'Edit Class' : 'Add Class'}
        subtitle={current.id ? current.name : 'Create a Young Saints age-group class.'}
        isDirty={isDirty}
        onClose={() => setDrawerOpen(false)}
        footer={
          <>
            <AdminButton variant="secondary" onClick={() => setDrawerOpen(false)} disabled={saving}>
              Cancel
            </AdminButton>
            <AdminButton type="submit" form="ys-form" variant="primary" loading={saving}>
              Save class
            </AdminButton>
          </>
        }
      >
        <form id="ys-form" onSubmit={handleSaveClass} noValidate className="space-y-6">
          <AdminFormSection title="Class Details">
            <AdminField label="Class Name" htmlFor="ys-name" required error={fieldErrors.name}>
              <input
                id="ys-name"
                required
                value={current.name || ''}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="e.g. Little Lights"
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <AdminField label="Age Range" htmlFor="ys-age" required error={fieldErrors.age_range}>
                <input
                  id="ys-age"
                  required
                  value={current.age_range || ''}
                  onChange={(e) => updateField('age_range', e.target.value)}
                  placeholder="Ages 3–6"
                  className={ADMIN_INPUT_CLASS}
                />
              </AdminField>
              <AdminField label="Room" htmlFor="ys-room" required error={fieldErrors.room}>
                <input
                  id="ys-room"
                  required
                  value={current.room || ''}
                  onChange={(e) => updateField('room', e.target.value)}
                  placeholder="Room 2B"
                  className={ADMIN_INPUT_CLASS}
                />
              </AdminField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <AdminField label="Time" htmlFor="ys-time" required error={fieldErrors.time}>
                <input
                  id="ys-time"
                  required
                  value={current.time || ''}
                  onChange={(e) => updateField('time', e.target.value)}
                  placeholder="10:45 - 12:30"
                  className={ADMIN_INPUT_CLASS}
                />
              </AdminField>
              <AdminField label="Class Leader" htmlFor="ys-leader">
                <input
                  id="ys-leader"
                  value={current.leader_name || ''}
                  onChange={(e) => updateField('leader_name', e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                />
              </AdminField>
            </div>

            <AdminField label="Description" htmlFor="ys-desc">
              <textarea
                id="ys-desc"
                rows={3}
                value={current.description || ''}
                onChange={(e) => updateField('description', e.target.value)}
                className={ADMIN_TEXTAREA_CLASS}
              />
            </AdminField>

            <AdminField label="Display Order" htmlFor="ys-order">
              <input
                id="ys-order"
                type="number"
                min={0}
                value={current.display_order ?? 1}
                onChange={(e) => updateField('display_order', Number(e.target.value))}
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>
          </AdminFormSection>
        </form>
      </AdminDrawer>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.name}"?`}
        description={`This will permanently remove "${deleteTarget?.name}" from Young Saints.`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <AdminToast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
