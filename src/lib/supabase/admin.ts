import { createClient as createSupabaseClient } from '@supabase/supabase-js';

/**
 * Server-only Supabase client authenticated with the Service Role key.
 * NEVER import this file in a Client Component or expose SUPABASE_SERVICE_ROLE_KEY to the browser.
 */
export function createAdminClient() {
  if (typeof window !== 'undefined') {
    throw new Error('Security violation: createAdminClient() must only be called on the server.');
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey || serviceRoleKey.includes('your-service-role-key')) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY is not configured.');
  }

  return createSupabaseClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
