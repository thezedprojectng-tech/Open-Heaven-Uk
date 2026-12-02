import React from 'react';
import { getAdminMediaWithStatus, getCurrentAdminContext } from '@/lib/data/admin-db';
import { MediaManager } from '@/components/admin/MediaManager';

export const dynamic = 'force-dynamic';

export default async function AdminMediaPage() {
  const [{ items, error }, ctx] = await Promise.all([
    getAdminMediaWithStatus(),
    getCurrentAdminContext(),
  ]);
  return <MediaManager initialItems={items} initialError={error} userRole={ctx.role} />;
}
