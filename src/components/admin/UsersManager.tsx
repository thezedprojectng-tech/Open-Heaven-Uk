'use client';

import React, { useState, useMemo } from 'react';
import { Plus, UserCheck, UserX, ShieldAlert } from 'lucide-react';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { AdminButton } from '@/components/admin/AdminButton';
import { DataTable, DataTableColumn, DataTableAction } from '@/components/admin/DataTable';
import { StatusBadge } from '@/components/admin/StatusBadge';
import { AdminToast, ToastMessage } from '@/components/admin/AdminToast';
import { AdminField, ADMIN_INPUT_CLASS, ADMIN_SELECT_CLASS } from '@/components/admin/AdminField';
import { inviteUserAction, updateUserRoleAction, toggleUserActiveAction } from '@/lib/actions/admin';
import { scrollToFirstAdminError } from '@/lib/validation/admin-errors';
import { Profile } from '@/types';

const PAGE_SIZE = 10;

export function UsersManager({ initialUsers }: { initialUsers: Profile[] }) {
  const [users, setUsers] = useState<Profile[]>(initialUsers);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState<'super_admin' | 'editor'>('editor');
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [page, setPage] = useState(1);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const filtered = useMemo(() => {
    return users.filter((u) => {
      const q = search.toLowerCase();
      const matchesSearch =
        u.full_name.toLowerCase().includes(q) || (u.email || '').toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && u.is_active !== false) ||
        (statusFilter === 'inactive' && u.is_active === false);
      return matchesSearch && matchesStatus;
    });
  }, [users, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    if (!inviteName.trim()) {
      setFieldErrors({ fullName: 'Please enter the staff member’s full name.' });
      scrollToFirstAdminError();
      return;
    }
    if (!inviteEmail.trim()) {
      setFieldErrors({ email: 'Please enter a valid email address.' });
      scrollToFirstAdminError();
      return;
    }
    setLoading(true);
    try {
      const res = await inviteUserAction(inviteEmail, inviteName, inviteRole);
      if (!res.success) {
        setToast({
          id: Date.now().toString(),
          type: 'error',
          message: res.error || 'Failed to invite user.',
        });
        return;
      }

      setUsers([
        ...users,
        {
          id: res.userId || Date.now().toString(),
          email: inviteEmail,
          full_name: inviteName,
          role: inviteRole,
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ]);
      setInviteEmail('');
      setInviteName('');
      setToast({
        id: Date.now().toString(),
        type: 'success',
        message: `Invitation sent to ${inviteEmail} (${inviteRole}).`,
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleRoleChange(id: string, newRole: 'super_admin' | 'editor') {
    const res = await updateUserRoleAction(id, newRole);
    if (res.success) {
      setUsers(users.map((u) => (u.id === id ? { ...u, role: newRole } : u)));
      setToast({ id: Date.now().toString(), type: 'success', message: 'Role updated.' });
    } else {
      setToast({
        id: Date.now().toString(),
        type: 'error',
        message: res.error || 'Failed to update role.',
      });
    }
  }

  async function handleToggleActive(user: Profile) {
    const nextActive = user.is_active === false;
    const res = await toggleUserActiveAction(user.id, nextActive);
    if (res.success) {
      setUsers(users.map((u) => (u.id === user.id ? { ...u, is_active: nextActive } : u)));
      setToast({
        id: Date.now().toString(),
        type: 'success',
        message: nextActive ? `${user.full_name} reactivated.` : `${user.full_name} deactivated.`,
      });
    } else {
      setToast({
        id: Date.now().toString(),
        type: 'error',
        message: res.error || 'Status update failed.',
      });
    }
  }

  const columns: DataTableColumn<Profile>[] = [
    {
      key: 'name',
      header: 'Staff Member',
      render: (u) => (
        <div className="min-w-0">
          <p className="font-semibold text-[var(--a-ink)] truncate">{u.full_name}</p>
          <p className="text-[12px] text-[var(--a-muted)] truncate">{u.email || '—'}</p>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (u) => (
        <select
          value={u.role}
          onChange={(e) => handleRoleChange(u.id, e.target.value as 'super_admin' | 'editor')}
          aria-label={`Change role for ${u.full_name}`}
          className="h-9 px-2.5 rounded-[8px] border border-[var(--a-border)] bg-[var(--a-surface)] text-[13px] font-medium text-[var(--a-ink)]"
        >
          <option value="editor">Editor</option>
          <option value="super_admin">Super Admin</option>
        </select>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (u) => (
        <StatusBadge
          status={u.is_active === false ? 'Inactive' : 'Active'}
          variant={u.is_active === false ? 'inactive' : 'active'}
        />
      ),
    },
  ];

  const actions: DataTableAction<Profile>[] = [
    {
      label: 'Deactivate',
      icon: <UserX className="w-4 h-4" aria-hidden="true" />,
      destructive: true,
      hidden: (u) => u.is_active === false,
      onClick: handleToggleActive,
    },
    {
      label: 'Reactivate',
      icon: <UserCheck className="w-4 h-4" aria-hidden="true" />,
      hidden: (u) => u.is_active !== false,
      onClick: handleToggleActive,
    },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="User Roles"
        description="Invite church staff via Supabase Auth, assign Editor or Super Admin roles, and deactivate access."
      />

      {/* Invite Card */}
      <form onSubmit={handleInvite} noValidate className="admin-card p-6 space-y-4">
        <h2 className="text-[16px] font-semibold text-[var(--a-ink)]">Invite Staff Member</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <AdminField label="Full Name" htmlFor="usr-name" required error={fieldErrors.fullName}>
            <input
              id="usr-name"
              required
              value={inviteName}
              onChange={(e) => {
                setInviteName(e.target.value);
                setFieldErrors((prev) => ({ ...prev, fullName: '' }));
              }}
              placeholder="Sarah Jenkins"
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>
          <AdminField label="Email Address" htmlFor="usr-email" required error={fieldErrors.email}>
            <input
              id="usr-email"
              type="email"
              required
              value={inviteEmail}
              onChange={(e) => {
                setInviteEmail(e.target.value);
                setFieldErrors((prev) => ({ ...prev, email: '' }));
              }}
              placeholder="sarah@openheavens.org.uk"
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>
          <AdminField label="Role" htmlFor="usr-role">
            <select
              id="usr-role"
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value as 'super_admin' | 'editor')}
              className={ADMIN_SELECT_CLASS}
            >
              <option value="editor">Editor (content only)</option>
              <option value="super_admin">Super Admin (full access)</option>
            </select>
          </AdminField>
          <AdminButton
            type="submit"
            variant="primary"
            loading={loading}
            icon={<Plus className="w-4 h-4" aria-hidden="true" />}
          >
            Send invite
          </AdminButton>
        </div>
      </form>

      <DataTable
        rows={paginated}
        columns={columns}
        actions={actions}
        searchValue={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search staff by name or email..."
        filterChips={[
          { value: 'all', label: 'All' },
          { value: 'active', label: 'Active' },
          { value: 'inactive', label: 'Inactive' },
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
        emptyIcon={<ShieldAlert className="w-6 h-6 text-[var(--a-primary)]" aria-hidden="true" />}
        emptyTitle="No staff accounts found"
        emptyDescription="Send an invitation above to add an editor or administrator."
      />

      <AdminToast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
