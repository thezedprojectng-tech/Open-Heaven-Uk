import React from 'react';
import { redirect } from 'next/navigation';
import { getAdminSettingsAndServiceTimes, getCurrentAdminContext } from '@/lib/data/admin-db';
import { SettingsManager } from '@/components/admin/SettingsManager';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const ctx = await getCurrentAdminContext();
  if (ctx.role !== 'super_admin') {
    redirect('/admin?error=forbidden');
  }
  const { settings, serviceTimes } = await getAdminSettingsAndServiceTimes();
  return <SettingsManager initialSettings={settings} initialServiceTimes={serviceTimes} />;
}
