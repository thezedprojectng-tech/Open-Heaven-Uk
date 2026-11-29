import React from 'react';
import { getAdminHomeGroups, getCurrentAdminContext } from '@/lib/data/admin-db';
import { HomeGroupsManager } from '@/components/admin/HomeGroupsManager';

export const dynamic = 'force-dynamic';

export default async function AdminHomeGroupsPage() {
  const [groups, ctx] = await Promise.all([getAdminHomeGroups(), getCurrentAdminContext()]);
  return <HomeGroupsManager initialGroups={groups} userRole={ctx.role} />;
}
