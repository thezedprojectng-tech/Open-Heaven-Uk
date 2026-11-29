import React from 'react';
import { getAdminLeaders, getCurrentAdminContext } from '@/lib/data/admin-db';
import { LeadersManager } from '@/components/admin/LeadersManager';

export const dynamic = 'force-dynamic';

export default async function AdminLeadersPage() {
  const [leaders, ctx] = await Promise.all([getAdminLeaders(), getCurrentAdminContext()]);
  return <LeadersManager initialLeaders={leaders} userRole={ctx.role} />;
}
