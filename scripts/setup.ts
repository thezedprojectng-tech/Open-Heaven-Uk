import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { Client as PgClient } from 'pg';

interface CheckResult {
  check: string;
  status: 'PASS' | 'FAIL' | 'SKIP';
  detail: string;
}

const results: CheckResult[] = [];

function record(check: string, status: 'PASS' | 'FAIL' | 'SKIP', detail: string) {
  results.push({ check, status, detail });
}

function loadEnvLocal(): Record<string, string> {
  const envPath = path.resolve(process.cwd(), '.env.local');
  const parsed: Record<string, string> = {};
  if (!fs.existsSync(envPath)) {
    return parsed;
  }
  const raw = fs.readFileSync(envPath, 'utf8');
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let val = trimmed.slice(eqIndex + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    parsed[key] = val;
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
  return parsed;
}

function isPlaceholder(val?: string): boolean {
  if (!val) return true;
  const lower = val.toLowerCase();
  return (
    lower.includes('your-project') ||
    lower.includes('your-anon-key') ||
    lower.includes('your-service-role-key') ||
    lower.includes('your-db-password')
  );
}

async function main() {
  console.log('\n=== Open Heavens UK — One-Command Supabase Activation ===\n');

  const envVars = loadEnvLocal();

  // 1. Validate required env variables (names only, never print values)
  const missingOrMalformed: string[] = [];
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const dbUrl = process.env.SUPABASE_DB_URL;
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!url || isPlaceholder(url) || !url.startsWith('https://')) {
    missingOrMalformed.push('NEXT_PUBLIC_SUPABASE_URL');
  }
  if (!anonKey || isPlaceholder(anonKey) || anonKey.length < 20) {
    missingOrMalformed.push('NEXT_PUBLIC_SUPABASE_ANON_KEY');
  }
  if (!serviceKey || isPlaceholder(serviceKey) || serviceKey.length < 20) {
    missingOrMalformed.push('SUPABASE_SERVICE_ROLE_KEY');
  }
  if (!adminEmail || !adminEmail.includes('@')) {
    missingOrMalformed.push('ADMIN_EMAIL');
  }
  if (!adminPassword || adminPassword.length < 8) {
    missingOrMalformed.push('ADMIN_PASSWORD (min 8 chars)');
  }

  // 2. Confirm service-role key is not exposed via any NEXT_PUBLIC_ variable
  const exposedServiceKey = Object.entries(envVars).some(
    ([k, v]) => k.startsWith('NEXT_PUBLIC_') && serviceKey && v === serviceKey
  );
  if (exposedServiceKey) {
    record('Service Role Key Isolation', 'FAIL', 'SUPABASE_SERVICE_ROLE_KEY is duplicated in a NEXT_PUBLIC_ variable.');
    printTable();
    process.exit(1);
  } else {
    record('Service Role Key Isolation', 'PASS', 'Not exposed in any NEXT_PUBLIC_ variable.');
  }

  if (missingOrMalformed.length > 0) {
    record(
      'Environment Validation',
      'FAIL',
      `Missing or malformed variables in .env.local: ${missingOrMalformed.join(', ')}`
    );
    printTable();
    console.log('\nUpdate .env.local with your live Supabase credentials and re-run: npm run setup\n');
    process.exit(1);
  }
  record('Environment Validation', 'PASS', 'All required .env.local variables present and well-formed.');

  // 3. Run supabase/setup.sql if SUPABASE_DB_URL is set
  if (dbUrl && !isPlaceholder(dbUrl) && dbUrl.startsWith('postgres')) {
    const sqlPath = path.resolve(process.cwd(), 'supabase/setup.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');
    const pg = new PgClient({ connectionString: dbUrl, ssl: { rejectUnauthorized: false } });
    try {
      await pg.connect();
      await pg.query(sql);
      record('Apply supabase/setup.sql', 'PASS', 'Schema, RLS policies, functions, and seed data applied.');
    } catch (err) {
      record(
        'Apply supabase/setup.sql',
        'FAIL',
        err instanceof Error ? err.message : 'Database connection or SQL execution failed.'
      );
      printTable();
      process.exit(1);
    } finally {
      await pg.end().catch(() => {});
    }
  } else {
    console.log(
      '\n[INFO] SUPABASE_DB_URL is not set. Please paste supabase/setup.sql into your Supabase SQL Editor and run it, then re-run `npm run setup` to complete verification.\n'
    );
    record(
      'Apply supabase/setup.sql',
      'SKIP',
      'SUPABASE_DB_URL not set; run supabase/setup.sql manually in Supabase SQL Editor.'
    );
    printTable();
    process.exit(0);
  }

  const adminClient = createClient(url!, serviceKey!, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const anonClient = createClient(url!, anonKey!, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // 4. Create storage bucket if missing
  try {
    const { data: buckets, error: listErr } = await adminClient.storage.listBuckets();
    if (listErr) throw listErr;
    const exists = buckets?.some((b) => b.id === 'media');
    if (!exists) {
      const { error: createErr } = await adminClient.storage.createBucket('media', { public: true });
      if (createErr) throw createErr;
      record('Storage Bucket (media)', 'PASS', 'Created public "media" bucket.');
    } else {
      record('Storage Bucket (media)', 'PASS', 'Bucket "media" already exists.');
    }
  } catch (err) {
    record(
      'Storage Bucket (media)',
      'FAIL',
      err instanceof Error ? err.message : 'Failed to verify/create storage bucket.'
    );
  }

  // 5. Create first super_admin from ADMIN_EMAIL and ADMIN_PASSWORD (never log password)
  try {
    const { data: listData, error: listUsersErr } = await adminClient.auth.admin.listUsers();
    if (listUsersErr) throw listUsersErr;

    let adminUserId = listData.users.find(
      (u) => u.email?.toLowerCase() === adminEmail!.toLowerCase()
    )?.id;

    if (!adminUserId) {
      const { data: created, error: createUserErr } = await adminClient.auth.admin.createUser({
        email: adminEmail!,
        password: adminPassword!,
        email_confirm: true,
        user_metadata: { full_name: 'Church Super Admin', role: 'super_admin' },
      });
      if (createUserErr || !created.user) {
        throw createUserErr || new Error('Failed to create super_admin user.');
      }
      adminUserId = created.user.id;
      record(
        'First Super Admin',
        'PASS',
        `Created ${adminEmail} with force_password_change=true. Change password after first login.`
      );
    } else {
      record('First Super Admin', 'PASS', `User ${adminEmail} already exists; ensuring super_admin profile.`);
    }

    const { error: profileErr } = await adminClient.from('profiles').upsert({
      id: adminUserId,
      email: adminEmail!,
      full_name: 'Church Super Admin',
      role: 'super_admin',
      is_active: true,
      force_password_change: true,
      updated_at: new Date().toISOString(),
    });
    if (profileErr) throw profileErr;
  } catch (err) {
    record(
      'First Super Admin',
      'FAIL',
      err instanceof Error ? err.message : 'Failed to bootstrap super_admin.'
    );
  }

  // 6. Smoke tests
  // 6a. Anon can insert into form_submissions
  const smokeEmail = `smoke-${Date.now()}@example.com`;
  const { error: anonInsertErr } = await anonClient.from('form_submissions').insert({
    form_type: 'contact',
    payload: { fullName: 'Setup Smoke Test', email: smokeEmail, message: 'Automated smoke check' },
    status: 'new',
    retention_days: 180,
  });
  if (anonInsertErr) {
    record('Smoke: Anon Insert Submission', 'FAIL', anonInsertErr.message);
  } else {
    record('Smoke: Anon Insert Submission', 'PASS', 'Anon inserted test submission.');
    // Clean up smoke record using service role
    await adminClient
      .from('form_submissions')
      .delete()
      .eq('form_type', 'contact')
      .contains('payload', { email: smokeEmail });
  }

  // 6b. Anon cannot read form_submissions
  const { data: anonReadSubs, error: anonReadSubsErr } = await anonClient
    .from('form_submissions')
    .select('id')
    .limit(1);
  if (!anonReadSubsErr && anonReadSubs && anonReadSubs.length > 0) {
    record('Smoke: Anon Blocked from Submissions', 'FAIL', 'Anon was able to read form_submissions!');
  } else {
    record('Smoke: Anon Blocked from Submissions', 'PASS', 'Anon cannot read form_submissions.');
  }

  // 6c. Anon cannot read audit_log or draft events
  const [{ data: anonAudit }, { data: anonDrafts }] = await Promise.all([
    anonClient.from('audit_log').select('id').limit(1),
    anonClient.from('events').select('id').eq('status', 'draft').limit(1),
  ]);
  if ((anonAudit && anonAudit.length > 0) || (anonDrafts && anonDrafts.length > 0)) {
    record('Smoke: Anon Blocked from Drafts/Audit', 'FAIL', 'Anon read draft event or audit_log.');
  } else {
    record('Smoke: Anon Blocked from Drafts/Audit', 'PASS', 'Anon cannot read draft events or audit_log.');
  }

  // 6d. Editor cannot reach user management / site_settings update
  const editorEmail = `smoke-editor-${Date.now()}@openheavens.org.uk`;
  const editorPass = `TempEd!${Date.now()}Aa`;
  let tempEditorId: string | undefined;
  try {
    const { data: edCreated } = await adminClient.auth.admin.createUser({
      email: editorEmail,
      password: editorPass,
      email_confirm: true,
    });
    tempEditorId = edCreated.user?.id;
    if (tempEditorId) {
      await adminClient.from('profiles').insert({
        id: tempEditorId,
        email: editorEmail,
        full_name: 'Temp Smoke Editor',
        role: 'editor',
        is_active: true,
      });
      const edClient = createClient(url!, anonKey!, {
        auth: { autoRefreshToken: false, persistSession: false },
      });
      await edClient.auth.signInWithPassword({ email: editorEmail, password: editorPass });
      const { error: edSettingsErr } = await edClient
        .from('site_settings')
        .update({ church_name: 'Should Fail' })
        .eq('id', 1);
      const { data: edAudit } = await edClient.from('audit_log').select('id').limit(1);

      if (!edSettingsErr || (edAudit && edAudit.length > 0)) {
        record('Smoke: Editor Restricted', 'FAIL', 'Editor could update site_settings or read audit_log.');
      } else {
        record('Smoke: Editor Restricted', 'PASS', 'Editor blocked from site_settings & audit_log.');
      }
    }
  } catch (err) {
    record('Smoke: Editor Restricted', 'FAIL', err instanceof Error ? err.message : 'Smoke test error.');
  } finally {
    if (tempEditorId) {
      await adminClient.from('profiles').delete().eq('id', tempEditorId);
      await adminClient.auth.admin.deleteUser(tempEditorId);
    }
  }

  // 6e. Public pages return 200 if local server is running
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  try {
    const res = await fetch(`${siteUrl}/`, { signal: AbortSignal.timeout(2500) });
    if (res.ok) {
      record('Smoke: Public Pages HTTP 200', 'PASS', `${siteUrl}/ returned ${res.status}.`);
    } else {
      record('Smoke: Public Pages HTTP 200', 'FAIL', `${siteUrl}/ returned ${res.status}.`);
    }
  } catch {
    record(
      'Smoke: Public Pages HTTP 200',
      'SKIP',
      `Server not running at ${siteUrl}. Start with \`npm run dev\` and verify.`
    );
  }

  printTable();
  const hasFail = results.some((r) => r.status === 'FAIL');
  process.exit(hasFail ? 1 : 0);
}

function printTable() {
  console.log('\n--- Setup & Smoke Test Report ---');
  for (const r of results) {
    console.log(`[${r.status.padEnd(4)}] ${r.check}: ${r.detail}`);
  }
  console.log('---------------------------------\n');
}

main().catch((err) => {
  console.error('Setup failed:', err);
  process.exit(1);
});
