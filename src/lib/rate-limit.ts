import { headers } from 'next/headers';
import { createClient } from '@/lib/supabase/server';

// Fallback in-memory store ONLY used when NEXT_PUBLIC_USE_MOCK=true
const mockStore = new Map<string, { count: number; resetAt: number }>();

function hasValidSupabaseEnv(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(url && key && !url.includes('your-project') && !key.includes('your-anon-key'));
}

/**
 * Persistent Supabase table-based rate limiter.
 * Uses public.check_rate_limit(p_key, p_limit, p_window_seconds) RPC.
 */
export async function checkRateLimit(
  limit: number = 5,
  windowMs: number = 10 * 60 * 1000,
  scope: string = 'form'
): Promise<{ success: boolean; remaining: number }> {
  const headerList = await headers();
  const forwarded = headerList.get('x-forwarded-for');
  const realIp = headerList.get('x-real-ip');
  const clientIp = forwarded?.split(',')[0].trim() || realIp || '127.0.0.1';
  const key = `${scope}:${clientIp}`;

  if (process.env.NEXT_PUBLIC_USE_MOCK === 'true' || !hasValidSupabaseEnv()) {
    const now = Date.now();
    const existing = mockStore.get(key);
    if (!existing || now > existing.resetAt) {
      mockStore.set(key, { count: 1, resetAt: now + windowMs });
      return { success: true, remaining: Math.max(limit - 1, 0) };
    }
    if (existing.count >= limit) {
      return { success: false, remaining: 0 };
    }
    existing.count += 1;
    return { success: true, remaining: Math.max(limit - existing.count, 0) };
  }

  try {
    const supabase = await createClient();
    const windowSeconds = Math.max(Math.ceil(windowMs / 1000), 1);
    const { data, error } = await supabase.rpc('check_rate_limit', {
      p_key: key,
      p_limit: limit,
      p_window_seconds: windowSeconds,
    });

    if (error) {
      console.error('[RATE LIMIT ERROR]', error.message);
      // Fail open on unexpected DB RPC error so legitimate users aren't locked out
      return { success: true, remaining: 1 };
    }

    const result = data as { success: boolean; remaining: number } | null;
    return {
      success: result?.success ?? true,
      remaining: result?.remaining ?? 0,
    };
  } catch (err) {
    console.error('[RATE LIMIT ERROR]', err);
    return { success: true, remaining: 1 };
  }
}
