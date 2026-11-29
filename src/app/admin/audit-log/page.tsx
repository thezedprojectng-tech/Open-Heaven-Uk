import React from 'react';
import { redirect } from 'next/navigation';
import { getAdminAuditLogs, getCurrentAdminContext } from '@/lib/data/admin-db';
import { AuditLogViewer } from '@/components/admin/AuditLogViewer';

export const dynamic = 'force-dynamic';

export default async function AdminAuditLogPage() {
  const ctx = await getCurrentAdminContext();
  if (ctx.role !== 'super_admin') {
    redirect('/admin?error=forbidden');
  }
  const logs = await getAdminAuditLogs();
  return <AuditLogViewer initialLogs={logs} />;
}
