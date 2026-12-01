import { NextRequest, NextResponse } from 'next/server';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';

const BOT_UA_REGEX =
  /bot|crawl|spider|slurp|bingpreview|headless|lighthouse|pingdom|uptime|curl|wget|python-requests|axios|go-http-client/i;

// Lightweight in-memory rate limit window (no IPs or user-agents stored)
const RATE_WINDOW_MS = 60_000;
const MAX_HITS_PER_WINDOW = 120;
let windowStart = Date.now();
let windowCount = 0;

function allowVisitIncrement(): boolean {
  const now = Date.now();
  if (now - windowStart > RATE_WINDOW_MS) {
    windowStart = now;
    windowCount = 0;
  }
  if (windowCount >= MAX_HITS_PER_WINDOW) {
    return false;
  }
  windowCount += 1;
  return true;
}

export async function POST(req: NextRequest) {
  try {
    const ua = req.headers.get('user-agent') || '';
    if (!ua || BOT_UA_REGEX.test(ua)) {
      return NextResponse.json({ ok: true, skipped: 'bot' });
    }

    const isPrefetch =
      req.headers.get('next-router-prefetch') !== null ||
      req.headers.get('purpose') === 'prefetch' ||
      (req.headers.get('sec-purpose') || '').includes('prefetch');

    if (isPrefetch) {
      return NextResponse.json({ ok: true, skipped: 'prefetch' });
    }

    let path = '';
    try {
      const body = await req.json();
      path = typeof body?.path === 'string' ? body.path : '';
    } catch {
      path = '';
    }

    const referer = req.headers.get('referer') || '';
    if (path.startsWith('/admin') || referer.includes('/admin')) {
      return NextResponse.json({ ok: true, skipped: 'admin' });
    }

    if (!allowVisitIncrement()) {
      return NextResponse.json({ ok: false, skipped: 'rate_limit' }, { status: 429 });
    }

    if (
      process.env.NEXT_PUBLIC_USE_MOCK === 'true' ||
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.SUPABASE_SERVICE_ROLE_KEY
    ) {
      return NextResponse.json({ ok: false, skipped: 'unconfigured' });
    }

    const admin = createSupabaseClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY,
      { auth: { persistSession: false, autoRefreshToken: false } }
    );
    const { data: current, error: fetchError } = await admin
      .from('site_stats')
      .select('total_visits')
      .eq('id', 1)
      .maybeSingle();

    if (fetchError) {
      return NextResponse.json({ ok: false }, { status: 503 });
    }

    const nextTotal = (current?.total_visits ?? 0) + 1;

    const { error: upsertError } = await admin
      .from('site_stats')
      .upsert(
        {
          id: 1,
          total_visits: nextTotal,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      );

    if (upsertError) {
      return NextResponse.json({ ok: false }, { status: 503 });
    }

    return NextResponse.json({ ok: true, total_visits: nextTotal });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
