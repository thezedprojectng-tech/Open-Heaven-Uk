import React from 'react';
import { getAdminPages } from '@/lib/data/admin-db';
import { PagesManager } from '@/components/admin/PagesManager';

export const dynamic = 'force-dynamic';

export default async function AdminPagesPage() {
  const pages = await getAdminPages();
  return <PagesManager initialPages={pages} />;
}
