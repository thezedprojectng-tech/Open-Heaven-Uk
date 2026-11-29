import React from 'react';
import { getAdminSubmissions, getCurrentAdminContext } from '@/lib/data/admin-db';
import { SubmissionsManager } from '@/components/admin/SubmissionsManager';

export const dynamic = 'force-dynamic';

export default async function AdminSubmissionsPage() {
  const [{ submissions, staff }, ctx] = await Promise.all([
    getAdminSubmissions(),
    getCurrentAdminContext(),
  ]);
  return <SubmissionsManager initialSubmissions={submissions} staff={staff} userRole={ctx.role} />;
}
