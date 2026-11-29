import React from 'react';
import { getAdminSermonsAndSeries, getCurrentAdminContext } from '@/lib/data/admin-db';
import { SermonsManager } from '@/components/admin/SermonsManager';

export const dynamic = 'force-dynamic';

export default async function AdminSermonsPage() {
  const [{ sermons, series }, ctx] = await Promise.all([
    getAdminSermonsAndSeries(),
    getCurrentAdminContext(),
  ]);
  return <SermonsManager initialSermons={sermons} series={series} userRole={ctx.role} />;
}
