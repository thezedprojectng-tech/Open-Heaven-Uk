import React from 'react';
import { getAdminMinistries, getCurrentAdminContext } from '@/lib/data/admin-db';
import { MinistriesManager } from '@/components/admin/MinistriesManager';

export const dynamic = 'force-dynamic';

export default async function AdminMinistriesPage() {
  const [ministries, ctx] = await Promise.all([getAdminMinistries(), getCurrentAdminContext()]);
  return <MinistriesManager initialMinistries={ministries} userRole={ctx.role} />;
}
