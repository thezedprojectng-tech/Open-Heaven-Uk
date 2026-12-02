import React from 'react';
import { createClient } from '@/lib/supabase/server';
import { AdminShell } from '@/components/admin/AdminShell';
import { Role } from '@/types';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const isMockMode =
    process.env.NEXT_PUBLIC_USE_MOCK === 'true' ||
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  let role: Role = 'super_admin';
  let userName = 'Church Administrator';
  let unreadCount = 0;

  if (!isMockMode) {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const [{ data: profile }, { count }] = await Promise.all([
          supabase
            .from('profiles')
            .select('role, full_name, email')
            .eq('id', user.id)
            .single(),
          supabase
            .from('form_submissions')
            .select('*', { count: 'exact', head: true })
            .eq('status', 'new'),
        ]);

        if (profile) {
          role = (profile.role as Role) || 'editor';
          userName = profile.full_name || profile.email || user.email || 'Staff';
        }
        unreadCount = count || 0;
      }
    } catch {
      // Unauthenticated on login/reset routes
    }
  } else {
    unreadCount = 3;
  }

  return (
    <AdminShell role={role} userName={userName} unreadCount={unreadCount} isMockMode={isMockMode}>
      {children}
    </AdminShell>
  );
}
