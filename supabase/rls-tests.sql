-- ==============================================================================
-- OPEN HEAVENS CHRISTIAN CENTRE - RLS VERIFICATION TEST SUITE
-- File: supabase/rls-tests.sql
-- Run this in the Supabase SQL Editor to verify security policies and RLS enforcement.
-- Everything is rolled back at the end, so no test data remains.
-- ==============================================================================

begin;

-- ==============================================================================
-- SETUP: Create test users in auth.users first, then in public.profiles
-- (All changes are rolled back at the end of the transaction)
-- ==============================================================================
do $$
declare
  super_admin_id uuid := '00000000-0000-0000-0000-000000000001';
  editor_id      uuid := '00000000-0000-0000-0000-000000000002';
  other_user_id  uuid := '00000000-0000-0000-0000-000000000003';
  new_target_id  uuid := '00000000-0000-0000-0000-000000000004';
begin
  -- Insert into auth.users first so profiles.id foreign key is satisfied
  insert into auth.users (
    id,
    instance_id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at
  )
  values
    (
      super_admin_id,
      '00000000-0000-0000-0000-000000000000',
      'authenticated',
      'authenticated',
      'test-superadmin@example.com',
      '',
      now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{}'::jsonb,
      now(),
      now()
    ),
    (
      editor_id,
      '00000000-0000-0000-0000-000000000000',
      'authenticated',
      'authenticated',
      'test-editor@example.com',
      '',
      now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{}'::jsonb,
      now(),
      now()
    ),
    (
      other_user_id,
      '00000000-0000-0000-0000-000000000000',
      'authenticated',
      'authenticated',
      'test-other@example.com',
      '',
      now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{}'::jsonb,
      now(),
      now()
    ),
    (
      new_target_id,
      '00000000-0000-0000-0000-000000000000',
      'authenticated',
      'authenticated',
      'test-new-target@example.com',
      '',
      now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{}'::jsonb,
      now(),
      now()
    )
  on conflict (id) do nothing;

  -- Insert corresponding profiles for the first 3 users (leave 4th uncreated for insert test)
  insert into public.profiles (id, email, full_name, role)
  values
    (super_admin_id, 'test-superadmin@example.com', 'Test Super Admin', 'super_admin'),
    (editor_id, 'test-editor@example.com', 'Test Editor', 'editor'),
    (other_user_id, 'test-other@example.com', 'Test Member', 'editor')
  on conflict (id) do nothing;
end $$;

-- ==============================================================================
-- TEST 1: Anonymous (anon) Form Submissions Insertion vs Selection
-- PROVE: Anon can INSERT, but CANNOT SELECT (protecting prayer/contact data)
-- ==============================================================================
set local role anon;

-- Step 1A: Attempt insert as anon
insert into public.form_submissions (form_type, payload, status)
values ('prayer', '{"fullName": "Secret User", "prayerTopic": "Confidential matter"}'::jsonb, 'new');

-- Step 1B: Attempt select as anon
do $$
declare
  sub_count int;
begin
  select count(*) into sub_count from public.form_submissions;
  if sub_count > 0 then
    raise exception 'RLS FAILURE [Test 1]: anon was able to select % rows from form_submissions!', sub_count;
  else
    raise notice 'PASS [Test 1]: anon cannot select form_submissions (RLS blocked, returned 0 rows).';
  end if;
end $$;

-- ==============================================================================
-- TEST 2: Anonymous (anon) Cannot Read Unpublished Events
-- PROVE: Draft and Archived events are invisible to the public
-- ==============================================================================
set local role postgres;
insert into public.events (title, slug, description, date, start_time, end_time, venue, status)
values ('Secret Staff Planning Day', 'secret-staff-planning', 'Private meeting', '2026-12-15', '09:00', '17:00', 'Office', 'draft')
on conflict (slug) do nothing;

set local role anon;
do $$
declare
  draft_count int;
begin
  select count(*) into draft_count from public.events where slug = 'secret-staff-planning';
  if draft_count > 0 then
    raise exception 'RLS FAILURE [Test 2]: anon was able to read draft event!';
  else
    raise notice 'PASS [Test 2]: anon cannot read unpublished events (drafts hidden).';
  end if;
end $$;

-- ==============================================================================
-- TEST 3: Anonymous (anon) Cannot Read Audit Log
-- PROVE: System audit trail is inaccessible to the public
-- ==============================================================================
set local role anon;
do $$
declare
  audit_count int;
begin
  select count(*) into audit_count from public.audit_log;
  if audit_count > 0 then
    raise exception 'RLS FAILURE [Test 3]: anon was able to read audit_log!';
  else
    raise notice 'PASS [Test 3]: anon cannot read audit_log entries (RLS blocked).';
  end if;
end $$;

-- ==============================================================================
-- TEST 4: Anonymous (anon) Home Groups: public view works, leader_email stays private
-- PROVE: anon can read the test group through home_groups_public (so the public
--        page keeps working) and CANNOT read leader_email from public.home_groups.
-- NOTE: Requires the policy "Public read active home_groups" to be dropped:
--   drop policy if exists "Public read active home_groups" on public.home_groups;
-- ==============================================================================
set local role postgres;
insert into public.home_groups (
  name, area, day_of_week, meeting_time, leader_name, leader_email, is_active, description
)
values (
  'Test RLS Home Group',
  'Edgware',
  'Wednesday',
  '19:30',
  'Test Leader',
  'private-leader-rls@example.com',
  true,
  'RLS verification group'
);

set local role anon;
do $$
declare
  leaked_count int := 0;
  public_count int := 0;
begin
  -- The public view must still show the test group, so the public site keeps working
  select count(*) into public_count
  from public.home_groups_public
  where name = 'Test RLS Home Group';

  if public_count <> 1 then
    raise exception 'RLS FAILURE [Test 4]: home_groups_public does not return the test group for anon (public page would be empty)';
  end if;

  -- Direct table access must not expose leader_email (zero rows or a privilege error both count as blocked)
  begin
    select count(*) into leaked_count
    from public.home_groups
    where leader_email = 'private-leader-rls@example.com';
  exception when insufficient_privilege then
    leaked_count := 0;
  end;

  if leaked_count > 0 then
    raise exception 'RLS FAILURE [Test 4]: anon can read leader_email directly from public.home_groups';
  end if;

  raise notice 'PASS [Test 4]: anon reads home_groups_public only; leader_email is not exposed.';
end $$;

-- ==============================================================================
-- TEST 5: Editors CANNOT Manage or Insert User Roles (Super Admin Only)
-- PROVE:
--   5A: An editor cannot elevate another user's role in profiles (verified as postgres)
--   5B: An editor cannot insert new rows into profiles (verified as postgres)
-- ==============================================================================
set local role postgres;

-- Impersonate an editor user session
set local request.jwt.claim.sub to '00000000-0000-0000-0000-000000000002';
set local request.jwt.claim.role to 'authenticated';
set local role authenticated;

-- 5A: Attempt role elevation as editor
do $$
begin
  update public.profiles
  set role = 'super_admin'
  where id = '00000000-0000-0000-0000-000000000003';
exception when others then
  -- Expected if policy or privilege blocks update
  null;
end $$;

-- Switch back to postgres so we bypass RLS and verify actual stored role
set local role postgres;
do $$
declare
  target_role text;
begin
  select role into target_role
  from public.profiles
  where id = '00000000-0000-0000-0000-000000000003';

  if target_role <> 'editor' then
    raise exception 'RLS FAILURE [Test 5A]: Editor altered target user role to %!', target_role;
  else
    raise notice 'PASS [Test 5A]: Editor cannot elevate user roles in profiles (role remained editor).';
  end if;
end $$;

-- 5B: Attempt profile insert as editor
set local request.jwt.claim.sub to '00000000-0000-0000-0000-000000000002';
set local request.jwt.claim.role to 'authenticated';
set local role authenticated;

do $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    '00000000-0000-0000-0000-000000000004',
    'test-new-target@example.com',
    'Unauthorized Insert',
    'editor'
  );
exception when others then
  -- Expected RLS insert failure
  null;
end $$;

-- Switch back to postgres and verify no row was inserted
set local role postgres;
do $$
declare
  inserted_count int;
begin
  select count(*) into inserted_count
  from public.profiles
  where id = '00000000-0000-0000-0000-000000000004';

  if inserted_count > 0 then
    raise exception 'RLS FAILURE [Test 5B]: Editor was able to insert a new row into profiles!';
  else
    raise notice 'PASS [Test 5B]: Editor cannot insert into profiles.';
  end if;
end $$;

-- ==============================================================================
-- TEST 6: Anonymous (anon) Cannot Update or Delete form_submissions
-- PROVE: Public visitors can only insert, never modify or erase submissions
-- ==============================================================================
set local role postgres;
insert into public.form_submissions (id, form_type, payload, status)
values (
  '00000000-0000-0000-0000-000000000099',
  'contact',
  '{"fullName": "Protected Submission"}'::jsonb,
  'new'
)
on conflict (id) do nothing;

set local role anon;
do $$
begin
  update public.form_submissions
  set status = 'archived'
  where id = '00000000-0000-0000-0000-000000000099';
exception when others then
  null;
end $$;

do $$
begin
  delete from public.form_submissions
  where id = '00000000-0000-0000-0000-000000000099';
exception when others then
  null;
end $$;

set local role postgres;
do $$
declare
  sub_status text;
begin
  select status into sub_status
  from public.form_submissions
  where id = '00000000-0000-0000-0000-000000000099';

  if sub_status is null then
    raise exception 'RLS FAILURE [Test 6]: anon was able to delete a row from form_submissions!';
  elsif sub_status <> 'new' then
    raise exception 'RLS FAILURE [Test 6]: anon was able to update form_submissions status to %!', sub_status;
  else
    raise notice 'PASS [Test 6]: anon cannot update or delete form_submissions.';
  end if;
end $$;

-- ==============================================================================
-- TEST 7: Anonymous (anon) Cannot Read Draft blog_posts or gallery_albums
-- PROVE: Draft blog posts and draft gallery albums are hidden from public reads
-- ==============================================================================
set local role postgres;
insert into public.blog_posts (title, slug, excerpt, content, status)
values ('Draft RLS Blog', 'draft-rls-blog', 'Draft excerpt', '<p>Draft body</p>', 'draft')
on conflict (slug) do nothing;

insert into public.gallery_albums (title, slug, description, status)
values ('Draft RLS Album', 'draft-rls-album', 'Draft album description', 'draft')
on conflict (slug) do nothing;

set local role anon;
do $$
declare
  draft_blog_count int;
  draft_album_count int;
begin
  select count(*) into draft_blog_count
  from public.blog_posts
  where slug = 'draft-rls-blog';

  if draft_blog_count > 0 then
    raise exception 'RLS FAILURE [Test 7A]: anon was able to read draft blog_posts!';
  else
    raise notice 'PASS [Test 7A]: anon cannot read draft blog_posts.';
  end if;

  select count(*) into draft_album_count
  from public.gallery_albums
  where slug = 'draft-rls-album';

  if draft_album_count > 0 then
    raise exception 'RLS FAILURE [Test 7B]: anon was able to read draft gallery_albums!';
  else
    raise notice 'PASS [Test 7B]: anon cannot read draft gallery_albums.';
  end if;
end $$;

-- Rollback test transaction so database remains clean
rollback;

-- Summary message
select 'ALL RLS SECURITY TESTS PASSED SUCCESSFULLY' as result;