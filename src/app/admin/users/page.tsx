import React from 'react';
import { redirect } from 'next/navigation';
import { getAdminUsers, getCurrentAdminContext } from '@/lib/data/admin-db';
import { UsersManager } from '@/components/admin/UsersManager';

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
  const ctx = await getCurrentAdminContext();
  if (ctx.role !== 'super_admin') {
    redirect('/admin?error=forbidden');
  }
  const users = await getAdminUsers();
  return <UsersManager initialUsers={users} />;
}
