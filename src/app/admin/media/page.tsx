import React from 'react';
import { getAdminMedia, getCurrentAdminContext } from '@/lib/data/admin-db';
import { MediaManager } from '@/components/admin/MediaManager';

export const dynamic = 'force-dynamic';

export default async function AdminMediaPage() {
  const [items, ctx] = await Promise.all([getAdminMedia(), getCurrentAdminContext()]);
  return <MediaManager initialItems={items} userRole={ctx.role} />;
}
