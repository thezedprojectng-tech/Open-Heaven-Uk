import React from 'react';
import { getAdminYoungSaints, getCurrentAdminContext } from '@/lib/data/admin-db';
import { YoungSaintsManager } from '@/components/admin/YoungSaintsManager';

export const dynamic = 'force-dynamic';

export default async function AdminYoungSaintsPage() {
  const [{ classes, leadName, leadEmail }, ctx] = await Promise.all([
    getAdminYoungSaints(),
    getCurrentAdminContext(),
  ]);
  return (
    <YoungSaintsManager
      initialClasses={classes}
      initialLeadName={leadName}
      initialLeadEmail={leadEmail}
      userRole={ctx.role}
    />
  );
}
