import React from 'react';
import { getAdminEvents, getCurrentAdminContext } from '@/lib/data/admin-db';
import { EventsManager } from '@/components/admin/EventsManager';

export const dynamic = 'force-dynamic';

export default async function AdminEventsPage() {
  const [events, ctx] = await Promise.all([getAdminEvents(), getCurrentAdminContext()]);
  return <EventsManager initialEvents={events} userRole={ctx.role} />;
}
