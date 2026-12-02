'use server';

import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { sanitizeRichHtml } from '@/lib/sanitize';
import { formatAdminActionError } from '@/lib/validation/admin-errors';
import { revalidatePath } from 'next/cache';

// ==============================================================================
// AUTHENTICATION & ROLE VERIFICATION HELPERS
// ==============================================================================

async function getAuthenticatedAdmin(minRole: 'editor' | 'super_admin' = 'editor') {
  const supabase = await createClient();

  if (process.env.NEXT_PUBLIC_USE_MOCK === 'true') {
    return {
      supabase,
      user: { id: 'mock-admin-id', email: 'admin@openheavens.org.uk' },
      role: 'super_admin' as const,
      isMock: true,
    };
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error('Unauthorized: You must be logged in to perform administrative actions.');
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role, full_name, is_active')
    .eq('id', user.id)
    .single();

  if (profileError || !profile) {
    throw new Error('Forbidden: No administrative profile found for your account.');
  }

  if (profile.is_active === false) {
    throw new Error('Forbidden: Your staff account has been deactivated.');
  }

  const userRole = profile.role as 'editor' | 'super_admin';

  if (minRole === 'super_admin' && userRole !== 'super_admin') {
    throw new Error('Forbidden: Super administrator privileges required for this action.');
  }

  return { supabase, user, role: userRole, isMock: false };
}

async function recordAuditLog(
  supabase: Awaited<ReturnType<typeof createClient>>,
  user: { id: string; email?: string },
  action: 'INSERT' | 'UPDATE' | 'DELETE',
  entityType: string,
  entityId: string,
  oldValues?: Record<string, unknown> | null,
  newValues?: Record<string, unknown> | null
) {
  try {
    if (process.env.NEXT_PUBLIC_USE_MOCK === 'true') return;
    await supabase.from('audit_log').insert({
      user_id: user.id.startsWith('mock') ? null : user.id,
      user_email: user.email || 'unknown',
      action,
      entity_type: entityType,
      entity_id: entityId,
      old_values: oldValues || null,
      new_values: newValues || null,
    });
  } catch (err) {
    console.error('Failed to write audit log:', err);
  }
}

// ==============================================================================
// 1. EVENTS MANAGEMENT (Editor / Super Admin)
// ==============================================================================

const eventSchema = z
  .object({
    id: z.string().optional(),
    title: z.string().min(2, 'Please enter an event title (at least 2 characters)'),
    slug: z.string().optional(),
    date: z.string().min(8, 'Please choose an event date'),
    start_time: z.string().min(2, 'Please enter a start time'),
    end_time: z.string().min(2, 'Please enter an end time'),
    venue: z.string().min(2, 'Please enter a venue'),
    description: z.string().min(10, 'Please enter a description (at least 10 characters)'),
    image_url: z.string().optional().default(''),
    image_alt: z.string().optional().default(''),
    registration_url: z.string().optional().default(''),
    online_link: z.string().optional().default(''),
    status: z.enum(['draft', 'published', 'archived']),
    is_recurring: z.boolean().default(false),
    recurrence_frequency: z.enum(['weekly', 'monthly']).optional(),
    recurrence_day: z.string().optional(),
    recurrence_until: z.string().optional(),
  })
  .superRefine((val, ctx) => {
    const hasImage = val.image_url.trim().length > 0;
    const isPublished = val.status === 'published';
    if ((isPublished || hasImage) && val.image_alt.trim().length < 3) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['image_alt'],
        message: 'Please add a short description of the image (alt text).',
      });
    }
  });

export async function saveEventAction(data: z.infer<typeof eventSchema>) {
  try {
    const { supabase, user, isMock } = await getAuthenticatedAdmin('editor');
    const validated = eventSchema.parse(data);
    if (isMock) return { success: true as const };

    const slug =
      validated.slug && validated.slug.trim().length > 0
        ? validated.slug.trim()
        : validated.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');

    let recurrenceId: string | null = null;
    if (validated.is_recurring && validated.recurrence_frequency) {
      const { data: rec, error: recError } = await supabase
        .from('event_recurrence')
        .insert({
          frequency: validated.recurrence_frequency,
          day_of_week: validated.recurrence_day || null,
          until_date: validated.recurrence_until || null,
        })
        .select('id')
        .single();
      if (!recError && rec) {
        recurrenceId = rec.id;
      }
    }

    const payload = {
      title: validated.title,
      slug,
      date: validated.date,
      start_time: validated.start_time,
      end_time: validated.end_time,
      venue: validated.venue,
      description: validated.description,
      image_url: validated.image_url,
      image_alt: validated.image_alt,
      registration_url: validated.registration_url,
      online_link: validated.online_link,
      status: validated.status,
      is_recurring: validated.is_recurring,
      recurrence_id: recurrenceId,
      updated_at: new Date().toISOString(),
    };

    if (validated.id) {
      const { data: existing } = await supabase
        .from('events')
        .select('*')
        .eq('id', validated.id)
        .single();
      const { error } = await supabase.from('events').update(payload).eq('id', validated.id);
      if (error) throw error;
      await recordAuditLog(supabase, user, 'UPDATE', 'events', validated.id, existing, payload);
    } else {
      const { data: inserted, error } = await supabase
        .from('events')
        .insert(payload)
        .select()
        .single();
      if (error) throw error;
      await recordAuditLog(
        supabase,
        user,
        'INSERT',
        'events',
        inserted?.id || 'new',
        null,
        payload
      );
    }

    revalidatePath('/');
    revalidatePath('/events');
    revalidatePath('/admin/events');
    return { success: true as const };
  } catch (err: unknown) {
    return formatAdminActionError(err, 'Failed to save event.');
  }
}

export async function deleteEventAction(id: string) {
  try {
    const { supabase, user, isMock } = await getAuthenticatedAdmin('super_admin');
    if (isMock) return { success: true as const };
    const { data: existing } = await supabase.from('events').select('*').eq('id', id).single();
    const { error } = await supabase.from('events').delete().eq('id', id);
    if (error) throw error;
    await recordAuditLog(supabase, user, 'DELETE', 'events', id, existing);
    revalidatePath('/');
    revalidatePath('/events');
    revalidatePath('/admin/events');
    return { success: true as const };
  } catch (err: unknown) {
    return formatAdminActionError(err, 'Failed to delete event.');
  }
}

export async function autoArchivePastEventsAction() {
  try {
    const { supabase, user, isMock } = await getAuthenticatedAdmin('editor');
    if (isMock) return { success: true as const, archivedCount: 0 };
    const today = new Date().toISOString().split('T')[0];
    const { data, error } = await supabase
      .from('events')
      .update({ status: 'archived', updated_at: new Date().toISOString() })
      .lt('date', today)
      .eq('status', 'published')
      .select('id');

    if (error) throw error;

    await recordAuditLog(supabase, user, 'UPDATE', 'events', 'bulk-auto-archive', null, {
      archived_before_date: today,
      count: data?.length || 0,
    });
    revalidatePath('/');
    revalidatePath('/events');
    revalidatePath('/admin/events');
    return { success: true as const, archivedCount: data?.length || 0 };
  } catch (err: unknown) {
    return formatAdminActionError(err, 'Failed to auto-archive past events.');
  }
}

// ==============================================================================
// 2. MINISTRIES MANAGEMENT
// ==============================================================================

const ministrySchema = z
  .object({
    id: z.string().optional(),
    name: z.string().min(2, 'Please enter a ministry name'),
    slug: z.string().optional(),
    description: z.string().min(10, 'Please enter a description (at least 10 characters)'),
    times: z.string().min(2, 'Please enter meeting times'),
    location: z.string().min(2, 'Please enter a location'),
    leader_name: z.string().optional().default(''),
    contact_email: z.string().email('Please enter a valid email address').optional().or(z.literal('')),
    image_url: z.string().optional().default(''),
    image_alt: z.string().optional().default(''),
    is_active: z.boolean().default(true),
    display_order: z.number().default(0),
  })
  .superRefine((val, ctx) => {
    const hasImage = val.image_url.trim().length > 0;
    if ((val.is_active || hasImage) && val.image_alt.trim().length < 3) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['image_alt'],
        message: 'Please add a short description of the image (alt text).',
      });
    }
  });

export async function saveMinistryAction(data: z.infer<typeof ministrySchema>) {
  try {
    const { supabase, user, isMock } = await getAuthenticatedAdmin('editor');
    const validated = ministrySchema.parse(data);
    if (isMock) return { success: true as const };

    const slug =
      validated.slug && validated.slug.trim().length > 0
        ? validated.slug.trim()
        : validated.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');

    const payload = { ...validated, slug, updated_at: new Date().toISOString() };

    if (validated.id) {
      const { data: existing } = await supabase
        .from('ministries')
        .select('*')
        .eq('id', validated.id)
        .single();
      const { error } = await supabase.from('ministries').update(payload).eq('id', validated.id);
      if (error) throw error;
      await recordAuditLog(supabase, user, 'UPDATE', 'ministries', validated.id, existing, payload);
    } else {
      const { data: inserted, error } = await supabase
        .from('ministries')
        .insert(payload)
        .select()
        .single();
      if (error) throw error;
      await recordAuditLog(
        supabase,
        user,
        'INSERT',
        'ministries',
        inserted?.id || 'new',
        null,
        payload
      );
    }

    revalidatePath('/ministries');
    revalidatePath('/admin/ministries');
    return { success: true as const };
  } catch (err: unknown) {
    return formatAdminActionError(err, 'Failed to save ministry.');
  }
}

export async function deleteMinistryAction(id: string) {
  try {
    const { supabase, user, isMock } = await getAuthenticatedAdmin('super_admin');
    if (isMock) return { success: true as const };
    const { data: existing } = await supabase.from('ministries').select('*').eq('id', id).single();
    const { error } = await supabase.from('ministries').delete().eq('id', id);
    if (error) throw error;
    await recordAuditLog(supabase, user, 'DELETE', 'ministries', id, existing);
    revalidatePath('/ministries');
    revalidatePath('/admin/ministries');
    return { success: true as const };
  } catch (err: unknown) {
    return formatAdminActionError(err, 'Failed to delete ministry.');
  }
}

// ==============================================================================
// 3. HOME GROUPS (Area-only safeguard)
// ==============================================================================

const STREET_PATTERN =
  /\b(\d+\s+[a-z]+|\d+|road|rd|street|st|lane|ln|avenue|ave|close|drive|dr|way|court|ct|gardens|crescent|place|flat|apt|apartment)\b/i;
const UK_POSTCODE_PATTERN = /\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b/i;

const homeGroupSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, 'Group name is required'),
  area: z
    .string()
    .min(2, 'Area name is required (e.g., Edgware, Stanmore)')
    .refine(
      (val) => !STREET_PATTERN.test(val) && !UK_POSTCODE_PATTERN.test(val),
      'Area must be a neighbourhood/town name only (e.g. Edgware, Stanmore) — street addresses and postcodes are not allowed.'
    ),
  day_of_week: z.string().min(3, 'Day is required'),
  meeting_time: z.string().min(3, 'Meeting time is required'),
  leader_name: z.string().min(2, 'Leader name is required'),
  leader_email: z.string().email('Valid internal leader email required'),
  virtual_instructions: z.string().optional().default(''),
  is_active: z.boolean().default(true),
  description: z.string().optional().default(''),
});

export async function saveHomeGroupAction(data: z.infer<typeof homeGroupSchema>) {
  try {
    const { supabase, user, isMock } = await getAuthenticatedAdmin('editor');
    const validated = homeGroupSchema.parse(data);
    if (isMock) return { success: true as const };

    const payload = { ...validated, updated_at: new Date().toISOString() };

    if (validated.id) {
      const { data: existing } = await supabase
        .from('home_groups')
        .select('*')
        .eq('id', validated.id)
        .single();
      const { error } = await supabase.from('home_groups').update(payload).eq('id', validated.id);
      if (error) throw error;
      await recordAuditLog(supabase, user, 'UPDATE', 'home_groups', validated.id, existing, {
        ...payload,
        leader_email: '[REDACTED]',
      });
    } else {
      const { data: inserted, error } = await supabase
        .from('home_groups')
        .insert(payload)
        .select()
        .single();
      if (error) throw error;
      await recordAuditLog(
        supabase,
        user,
        'INSERT',
        'home_groups',
        inserted?.id || 'new',
        null,
        { ...payload, leader_email: '[REDACTED]' }
      );
    }

    revalidatePath('/home-groups');
    revalidatePath('/admin/home-groups');
    return { success: true as const };
  } catch (err: unknown) {
    return formatAdminActionError(err, 'Failed to save home group.');
  }
}

export async function deleteHomeGroupAction(id: string) {
  try {
    const { supabase, user, isMock } = await getAuthenticatedAdmin('super_admin');
    if (isMock) return { success: true as const };
    const { data: existing } = await supabase.from('home_groups').select('id, name, area').eq('id', id).single();
    const { error } = await supabase.from('home_groups').delete().eq('id', id);
    if (error) throw error;
    await recordAuditLog(supabase, user, 'DELETE', 'home_groups', id, existing);
    revalidatePath('/home-groups');
    revalidatePath('/admin/home-groups');
    return { success: true as const };
  } catch (err: unknown) {
    return formatAdminActionError(err, 'Failed to delete home group.');
  }
}

// ==============================================================================
// 4. SERMONS & MEDIA WATCH
// ==============================================================================

const YOUTUBE_REGEX =
  /^https?:\/\/(www\.)?(youtube\.com\/(watch\?v=|embed\/|live\/|shorts\/)|youtu\.be\/)[\w-]{6,}/i;

const sermonSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(2, 'Sermon title is required'),
  slug: z.string().optional(),
  date: z.string().min(8, 'Date is required'),
  series_id: z.string().optional().nullable(),
  speaker: z.string().min(2, 'Speaker name is required'),
  youtube_url: z
    .string()
    .url('Please enter a valid YouTube URL')
    .refine((val) => YOUTUBE_REGEX.test(val), 'Must be a valid YouTube watch, share, or live URL'),
  audio_url: z.string().optional().default(''),
  notes: z.string().optional().default(''),
  duration: z.string().optional().default(''),
  scripture: z.string().optional().default(''),
  is_featured: z.boolean().default(false),
  status: z.enum(['draft', 'published']).default('published'),
});

export async function saveSermonAction(data: z.infer<typeof sermonSchema>) {
  try {
    const { supabase, user, isMock } = await getAuthenticatedAdmin('editor');
    const validated = sermonSchema.parse(data);
    if (isMock) return { success: true as const };

    const slug =
      validated.slug && validated.slug.trim().length > 0
        ? validated.slug.trim()
        : validated.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');

    const payload = {
      title: validated.title,
      slug,
      date: validated.date,
      series_id: validated.series_id && validated.series_id.length > 0 ? validated.series_id : null,
      speaker: validated.speaker,
      youtube_url: validated.youtube_url,
      audio_url: validated.audio_url,
      notes: validated.notes,
      duration: validated.duration,
      scripture: validated.scripture,
      is_featured: validated.is_featured,
      status: validated.status,
      updated_at: new Date().toISOString(),
    };

    if (validated.id) {
      const { data: existing } = await supabase
        .from('sermons')
        .select('*')
        .eq('id', validated.id)
        .single();
      const { error } = await supabase.from('sermons').update(payload).eq('id', validated.id);
      if (error) throw error;
      await recordAuditLog(supabase, user, 'UPDATE', 'sermons', validated.id, existing, payload);
    } else {
      const { data: inserted, error } = await supabase
        .from('sermons')
        .insert(payload)
        .select()
        .single();
      if (error) throw error;
      await recordAuditLog(
        supabase,
        user,
        'INSERT',
        'sermons',
        inserted?.id || 'new',
        null,
        payload
      );
    }

    revalidatePath('/');
    revalidatePath('/watch');
    revalidatePath('/messages');
    revalidatePath('/admin/sermons');
    return { success: true as const };
  } catch (err: unknown) {
    return formatAdminActionError(err, 'Failed to save sermon.');
  }
}

export async function deleteSermonAction(id: string) {
  try {
    const { supabase, user, isMock } = await getAuthenticatedAdmin('super_admin');
    if (isMock) return { success: true as const };
    const { data: existing } = await supabase.from('sermons').select('*').eq('id', id).single();
    const { error } = await supabase.from('sermons').delete().eq('id', id);
    if (error) throw error;
    await recordAuditLog(supabase, user, 'DELETE', 'sermons', id, existing);
    revalidatePath('/');
    revalidatePath('/watch');
    revalidatePath('/messages');
    revalidatePath('/admin/sermons');
    return { success: true as const };
  } catch (err: unknown) {
    return formatAdminActionError(err, 'Failed to delete sermon.');
  }
}

// ==============================================================================
// 5. YOUNG SAINTS & SAFEGUARDING
// ==============================================================================

const youngSaintsSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, 'Class name is required'),
  age_range: z.string().min(2, 'Age range is required'),
  time: z.string().min(2, 'Time is required'),
  room: z.string().min(2, 'Room is required'),
  leader_name: z.string().min(2, 'Leader name is required'),
  description: z.string().min(5, 'Description is required'),
  display_order: z.number().default(0),
});

export async function saveYoungSaintsClassAction(data: z.infer<typeof youngSaintsSchema>) {
  try {
    const { supabase, user, isMock } = await getAuthenticatedAdmin('editor');
    const validated = youngSaintsSchema.parse(data);
    if (isMock) return { success: true as const };

    const payload = { ...validated, updated_at: new Date().toISOString() };

    if (validated.id) {
      const { data: existing } = await supabase
        .from('young_saints_classes')
        .select('*')
        .eq('id', validated.id)
        .single();
      const { error } = await supabase
        .from('young_saints_classes')
        .update(payload)
        .eq('id', validated.id);
      if (error) throw error;
      await recordAuditLog(
        supabase,
        user,
        'UPDATE',
        'young_saints_classes',
        validated.id,
        existing,
        payload
      );
    } else {
      const { data: inserted, error } = await supabase
        .from('young_saints_classes')
        .insert(payload)
        .select()
        .single();
      if (error) throw error;
      await recordAuditLog(
        supabase,
        user,
        'INSERT',
        'young_saints_classes',
        inserted?.id || 'new',
        null,
        payload
      );
    }

    revalidatePath('/young-saints');
    revalidatePath('/admin/young-saints');
    return { success: true as const };
  } catch (err: unknown) {
    return formatAdminActionError(err, 'Failed to save class.');
  }
}

export async function deleteYoungSaintsClassAction(id: string) {
  try {
    const { supabase, user, isMock } = await getAuthenticatedAdmin('super_admin');
    if (isMock) return { success: true as const };
    const { data: existing } = await supabase
      .from('young_saints_classes')
      .select('*')
      .eq('id', id)
      .single();
    const { error } = await supabase.from('young_saints_classes').delete().eq('id', id);
    if (error) throw error;
    await recordAuditLog(supabase, user, 'DELETE', 'young_saints_classes', id, existing);
    revalidatePath('/young-saints');
    revalidatePath('/admin/young-saints');
    return { success: true as const };
  } catch (err: unknown) {
    return formatAdminActionError(err, 'Failed to delete class.');
  }
}

export async function updateSafeguardingLeadAction(name: string, email: string) {
  try {
    const { supabase, user, isMock } = await getAuthenticatedAdmin('super_admin');
    const validated = z
      .object({
        name: z.string().min(2),
        email: z.string().email(),
      })
      .parse({ name, email });
    if (isMock) return { success: true as const };

    const { data: existing } = await supabase
      .from('site_settings')
      .select('safeguarding_lead_name, safeguarding_lead_email')
      .eq('id', 1)
      .single();

    const { error } = await supabase
      .from('site_settings')
      .update({
        safeguarding_lead_name: validated.name,
        safeguarding_lead_email: validated.email,
        updated_at: new Date().toISOString(),
      })
      .eq('id', 1);

    if (error) throw error;

    await recordAuditLog(supabase, user, 'UPDATE', 'site_settings', '1', existing, {
      safeguarding_lead_name: validated.name,
      safeguarding_lead_email: validated.email,
    });

    revalidatePath('/safeguarding');
    revalidatePath('/young-saints');
    return { success: true as const };
  } catch (err: unknown) {
    return formatAdminActionError(err, 'Failed to update Safeguarding Lead.');
  }
}

// ==============================================================================
// 6. LEADERS MANAGEMENT
// ==============================================================================

const leaderSchema = z
  .object({
    id: z.string().optional(),
    name: z.string().min(2, 'Please enter a leader name'),
    role: z.string().min(2, 'Please enter a role or title'),
    bio: z.string().min(10, 'Please enter a short biography (at least 10 characters)'),
    photo_url: z.string().optional().default(''),
    photo_alt: z.string().optional().default(''),
    display_order: z.number().default(0),
    is_active: z.boolean().default(true),
  })
  .superRefine((val, ctx) => {
    const hasImage = val.photo_url.trim().length > 0;
    if ((val.is_active || hasImage) && val.photo_alt.trim().length < 3) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['photo_alt'],
        message: 'Please add a short description of the image (alt text).',
      });
    }
  });

export async function saveLeaderAction(data: z.infer<typeof leaderSchema>) {
  try {
    const { supabase, user, isMock } = await getAuthenticatedAdmin('editor');
    const validated = leaderSchema.parse(data);
    if (isMock) return { success: true as const };

    const payload = { ...validated, updated_at: new Date().toISOString() };

    if (validated.id) {
      const { data: existing } = await supabase
        .from('leaders')
        .select('*')
        .eq('id', validated.id)
        .single();
      const { error } = await supabase.from('leaders').update(payload).eq('id', validated.id);
      if (error) throw error;
      await recordAuditLog(supabase, user, 'UPDATE', 'leaders', validated.id, existing, payload);
    } else {
      const { data: inserted, error } = await supabase
        .from('leaders')
        .insert(payload)
        .select()
        .single();
      if (error) throw error;
      await recordAuditLog(
        supabase,
        user,
        'INSERT',
        'leaders',
        inserted?.id || 'new',
        null,
        payload
      );
    }

    revalidatePath('/about');
    revalidatePath('/admin/leaders');
    return { success: true as const };
  } catch (err: unknown) {
    return formatAdminActionError(err, 'Failed to save leader.');
  }
}

export async function deleteLeaderAction(id: string) {
  try {
    const { supabase, user, isMock } = await getAuthenticatedAdmin('super_admin');
    if (isMock) return { success: true as const };
    const { data: existing } = await supabase.from('leaders').select('*').eq('id', id).single();
    const { error } = await supabase.from('leaders').delete().eq('id', id);
    if (error) throw error;
    await recordAuditLog(supabase, user, 'DELETE', 'leaders', id, existing);
    revalidatePath('/about');
    revalidatePath('/admin/leaders');
    return { success: true as const };
  } catch (err: unknown) {
    return formatAdminActionError(err, 'Failed to delete leader.');
  }
}

// ==============================================================================
// 7. MANAGED PAGES (Tiptap HTML, sanitised on save)
// ==============================================================================

const pageContentSchema = z.object({
  title: z.string().min(2),
  summary: z.string().optional().default(''),
  content: z.string().min(5),
  meta_description: z.string().optional().default(''),
});

export async function savePageAction(slug: string, data: z.infer<typeof pageContentSchema>) {
  try {
    const { supabase, user, isMock } = await getAuthenticatedAdmin('editor');
    const validated = pageContentSchema.parse(data);
    const cleanContent = sanitizeRichHtml(validated.content);
    if (isMock) return { success: true as const };

    const { data: existing } = await supabase.from('pages').select('*').eq('slug', slug).single();
    const payload = {
      slug,
      title: validated.title,
      summary: validated.summary,
      content: cleanContent,
      meta_description: validated.meta_description,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase.from('pages').upsert(payload, { onConflict: 'slug' });
    if (error) throw error;

    await recordAuditLog(supabase, user, 'UPDATE', 'pages', slug, existing, {
      title: validated.title,
      updated_at: payload.updated_at,
    });

    revalidatePath(`/${slug}`);
    revalidatePath('/admin/pages');
    return { success: true as const, content: cleanContent };
  } catch (err: unknown) {
    return formatAdminActionError(err, 'Failed to update page.');
  }
}

// ==============================================================================
// 8. SUBMISSIONS INBOX
// ==============================================================================

export async function updateSubmissionAction(
  id: string,
  updates: {
    status?: 'new' | 'handled' | 'archived';
    assigned_to?: string | null;
    admin_notes?: string;
  }
) {
  try {
    const { supabase, user, isMock } = await getAuthenticatedAdmin('editor');
    if (isMock) return { success: true as const };

    const { data: existing } = await supabase
      .from('form_submissions')
      .select('status, assigned_to, admin_notes')
      .eq('id', id)
      .single();

    const { error } = await supabase.from('form_submissions').update(updates).eq('id', id);
    if (error) throw error;

    await recordAuditLog(supabase, user, 'UPDATE', 'form_submissions', id, existing, updates);
    revalidatePath('/admin/submissions');
    revalidatePath('/admin');
    return { success: true as const };
  } catch (err: unknown) {
    return formatAdminActionError(err, 'Failed to update submission.');
  }
}

export async function updateSubmissionStatusAction(
  id: string,
  status: 'new' | 'handled' | 'archived'
) {
  return updateSubmissionAction(id, { status });
}

export async function deleteSubmissionAction(id: string) {
  try {
    const { supabase, user, isMock } = await getAuthenticatedAdmin('super_admin');
    if (isMock) return { success: true as const };
    const { error } = await supabase.from('form_submissions').delete().eq('id', id);
    if (error) throw error;
    await recordAuditLog(supabase, user, 'DELETE', 'form_submissions', id);
    revalidatePath('/admin/submissions');
    revalidatePath('/admin');
    return { success: true as const };
  } catch (err: unknown) {
    return formatAdminActionError(err, 'Failed to delete submission.');
  }
}

export async function purgeExpiredSubmissionsAction() {
  try {
    const { supabase, user, isMock } = await getAuthenticatedAdmin('super_admin');
    if (isMock) return { success: true as const, deletedCount: 0 };
    const { data, error } = await supabase.rpc('purge_expired_submissions');
    if (error) throw error;

    await recordAuditLog(supabase, user, 'DELETE', 'form_submissions', 'retention-purge', null, {
      deleted_count: data ?? 0,
    });
    revalidatePath('/admin/submissions');
    revalidatePath('/admin');
    return { success: true as const, deletedCount: Number(data ?? 0) };
  } catch (err: unknown) {
    return formatAdminActionError(err, 'Failed to purge expired submissions.');
  }
}

export async function exportSubmissionsCsvAction() {
  try {
    const { supabase, isMock } = await getAuthenticatedAdmin('super_admin');
    if (isMock) return { success: true as const, csv: 'id,form_type,status,created_at\n' };

    const { data, error } = await supabase
      .from('form_submissions')
      .select('id, form_type, status, admin_notes, retention_days, created_at, payload')
      .order('created_at', { ascending: false });

    if (error) throw error;

    const escapeCsv = (val: unknown) => {
      const str = typeof val === 'string' ? val : JSON.stringify(val ?? '');
      return `"${str.replace(/"/g, '""')}"`;
    };

    const header = ['id', 'form_type', 'status', 'name', 'email', 'admin_notes', 'retention_days', 'created_at', 'payload'];
    const rows = (data || []).map((row) => {
      const p = (row.payload || {}) as Record<string, unknown>;
      return [
        escapeCsv(row.id),
        escapeCsv(row.form_type),
        escapeCsv(row.status),
        escapeCsv(p.fullName || p.name || ''),
        escapeCsv(p.email || ''),
        escapeCsv(row.admin_notes || ''),
        escapeCsv(row.retention_days),
        escapeCsv(row.created_at),
        escapeCsv(row.payload),
      ].join(',');
    });

    return { success: true as const, csv: [header.join(','), ...rows].join('\n') };
  } catch (err: unknown) {
    return formatAdminActionError(err, 'Failed to export CSV.');
  }
}

// ==============================================================================
// 9. SITE SETTINGS & SERVICE TIMES (Super Admin Only)
// ==============================================================================

const siteSettingsSchema = z.object({
  church_name: z.string().min(2),
  charity_number: z.string().min(2),
  address_line1: z.string().min(2),
  address_line2: z.string().optional().default(''),
  city: z.string().min(2),
  postcode: z.string().min(2),
  primary_phone: z.string().min(4),
  secondary_phone: z.string().optional().default(''),
  contact_email: z.string().email(),
  bank_name: z.string().min(2),
  bank_account_name: z.string().min(2),
  bank_sort_code: z.string().min(4),
  bank_account_number: z.string().min(4),
  gift_aid_notice: z.string().min(10),
  social_facebook: z.string().optional().default(''),
  social_instagram: z.string().optional().default(''),
  social_youtube: z.string().optional().default(''),
  social_twitter: z.string().optional().default(''),
  visit_starting_count: z.coerce.number().int().min(0).optional().default(0),
});

export async function updateSiteSettingsAction(data: z.infer<typeof siteSettingsSchema>) {
  try {
    const { supabase, user, isMock } = await getAuthenticatedAdmin('super_admin');
    const validated = siteSettingsSchema.parse(data);
    if (isMock) return { success: true as const };

    const { data: existing } = await supabase.from('site_settings').select('*').eq('id', 1).single();
    const { error } = await supabase
      .from('site_settings')
      .update({ ...validated, updated_at: new Date().toISOString() })
      .eq('id', 1);

    if (error) throw error;

    await recordAuditLog(supabase, user, 'UPDATE', 'site_settings', '1', existing, validated);
    revalidatePath('/', 'layout');
    revalidatePath('/give');
    revalidatePath('/contact');
    revalidatePath('/admin/settings');
    return { success: true as const };
  } catch (err: unknown) {
    return formatAdminActionError(err, 'Failed to save site settings.');
  }
}

const serviceTimeSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(2, 'Label / Title is required'),
  day_of_week: z.enum([
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ]),
  start_time: z.string().min(3, 'Start time is required'),
  end_time: z.string().min(3, 'End time is required'),
  venue: z.string().min(2, 'Place / Venue is required'),
  description: z.string().optional().default(''),
  is_online: z.boolean().default(false),
  online_link: z.string().optional().default(''),
  is_active: z.boolean().default(true),
  display_order: z.number().default(0),
});

export async function saveServiceTimeAction(data: z.infer<typeof serviceTimeSchema>) {
  try {
    const { supabase, user, isMock } = await getAuthenticatedAdmin('super_admin');
    const validated = serviceTimeSchema.parse(data);
    if (isMock) return { success: true as const };

    const payload = { ...validated, updated_at: new Date().toISOString() };

    if (validated.id) {
      const { data: existing } = await supabase
        .from('service_times')
        .select('*')
        .eq('id', validated.id)
        .single();
      const { error } = await supabase
        .from('service_times')
        .update(payload)
        .eq('id', validated.id);
      if (error) throw error;
      await recordAuditLog(supabase, user, 'UPDATE', 'service_times', validated.id, existing, payload);
    } else {
      const { data: inserted, error } = await supabase
        .from('service_times')
        .insert(payload)
        .select()
        .single();
      if (error) throw error;
      await recordAuditLog(
        supabase,
        user,
        'INSERT',
        'service_times',
        inserted?.id || 'new',
        null,
        payload
      );
    }

    revalidatePath('/', 'layout');
    revalidatePath('/im-new');
    revalidatePath('/admin/settings');
    return { success: true as const };
  } catch (err: unknown) {
    return formatAdminActionError(err, 'Failed to save service time.');
  }
}

export async function deleteServiceTimeAction(id: string) {
  try {
    const { supabase, user, isMock } = await getAuthenticatedAdmin('super_admin');
    if (isMock) return { success: true as const };
    const { data: existing } = await supabase
      .from('service_times')
      .select('*')
      .eq('id', id)
      .single();
    const { error } = await supabase.from('service_times').delete().eq('id', id);
    if (error) throw error;
    await recordAuditLog(supabase, user, 'DELETE', 'service_times', id, existing);
    revalidatePath('/', 'layout');
    revalidatePath('/im-new');
    revalidatePath('/admin/settings');
    return { success: true as const };
  } catch (err: unknown) {
    return formatAdminActionError(err, 'Failed to delete service time.');
  }
}

// ==============================================================================
// 10. USER MANAGEMENT & ROLES (Super Admin Only, uses Service Role server-only)
// ==============================================================================

export async function inviteUserAction(
  email: string,
  fullName: string,
  role: 'super_admin' | 'editor'
) {
  try {
    const { supabase, user, isMock } = await getAuthenticatedAdmin('super_admin');
    const validated = z
      .object({
        email: z.string().email('Valid email required'),
        fullName: z.string().min(2, 'Full name is required'),
        role: z.enum(['super_admin', 'editor']),
      })
      .parse({ email, fullName, role });

    if (isMock) return { success: true as const };

    const adminClient = createAdminClient();
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
    const { data: invited, error: inviteError } = await adminClient.auth.admin.inviteUserByEmail(
      validated.email,
      {
        data: { full_name: validated.fullName, role: validated.role },
        redirectTo: `${siteUrl}/admin/reset-password`,
      }
    );

    if (inviteError || !invited.user) {
      return { success: false, error: inviteError?.message || 'Failed to invite user.' };
    }

    const { error: profileError } = await adminClient.from('profiles').upsert({
      id: invited.user.id,
      email: validated.email,
      full_name: validated.fullName,
      role: validated.role,
      is_active: true,
      force_password_change: false,
      updated_at: new Date().toISOString(),
    });

    if (profileError) {
      return { success: false, error: profileError.message };
    }

    await recordAuditLog(supabase, user, 'INSERT', 'profiles', invited.user.id, null, {
      email: validated.email,
      full_name: validated.fullName,
      role: validated.role,
    });

    revalidatePath('/admin/users');
    return { success: true as const, userId: invited.user.id };
  } catch (err: unknown) {
    return formatAdminActionError(err, 'Failed to invite user.');
  }
}

export async function updateUserRoleAction(id: string, newRole: 'super_admin' | 'editor') {
  try {
    const { supabase, user, isMock } = await getAuthenticatedAdmin('super_admin');
    if (isMock) return { success: true as const };

    const { data: existing } = await supabase
      .from('profiles')
      .select('role, email')
      .eq('id', id)
      .single();

    const adminClient = createAdminClient();
    const { error } = await adminClient
      .from('profiles')
      .update({ role: newRole, updated_at: new Date().toISOString() })
      .eq('id', id);

    if (error) throw error;

    await recordAuditLog(supabase, user, 'UPDATE', 'profiles', id, existing, { role: newRole });
    revalidatePath('/admin/users');
    return { success: true as const };
  } catch (err: unknown) {
    return formatAdminActionError(err, 'Failed to update role.');
  }
}

export async function toggleUserActiveAction(id: string, isActive: boolean) {
  try {
    const { supabase, user, isMock } = await getAuthenticatedAdmin('super_admin');
    if (id === user.id && !isActive) {
      return { success: false, error: 'You cannot deactivate your own account.' };
    }
    if (isMock) return { success: true as const };

    const { data: existing } = await supabase
      .from('profiles')
      .select('is_active, email')
      .eq('id', id)
      .single();

    const adminClient = createAdminClient();
    const { error } = await adminClient
      .from('profiles')
      .update({ is_active: isActive, updated_at: new Date().toISOString() })
      .eq('id', id);

    if (error) throw error;

    await recordAuditLog(supabase, user, 'UPDATE', 'profiles', id, existing, {
      is_active: isActive,
    });
    revalidatePath('/admin/users');
    return { success: true as const };
  } catch (err: unknown) {
    return formatAdminActionError(err, 'Failed to update user status.');
  }
}

export async function deleteUserAction(id: string) {
  return toggleUserActiveAction(id, false);
}

// ==============================================================================
// 11. GALLERY MANAGEMENT (Editor / Super Admin)
// ==============================================================================

const galleryAlbumSchema = z
  .object({
    id: z.string().optional(),
    title: z.string().min(2, 'Please enter an album title'),
    slug: z.string().optional(),
    description: z.string().optional().default(''),
    cover_image_url: z.string().optional().default(''),
    cover_image_alt: z.string().optional().default(''),
    event_date: z.string().optional().default(''),
    status: z.enum(['draft', 'published']),
    display_order: z.number().default(0),
  })
  .superRefine((val, ctx) => {
    const hasImage = val.cover_image_url.trim().length > 0;
    const isPublished = val.status === 'published';
    if ((isPublished || hasImage) && val.cover_image_alt.trim().length < 3) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['cover_image_alt'],
        message: 'Please add a short description of the image (alt text).',
      });
    }
  });

export async function saveGalleryAlbumAction(data: z.infer<typeof galleryAlbumSchema>) {
  try {
    const { supabase, user, isMock } = await getAuthenticatedAdmin('editor');
    const validated = galleryAlbumSchema.parse(data);
    if (isMock) return { success: true as const };

    const slug =
      validated.slug && validated.slug.trim().length > 0
        ? validated.slug.trim()
        : validated.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');

    const payload = {
      title: validated.title,
      slug,
      description: validated.description,
      cover_image_url: validated.cover_image_url,
      cover_image_alt: validated.cover_image_alt,
      event_date: validated.event_date || null,
      status: validated.status,
      display_order: validated.display_order,
      updated_at: new Date().toISOString(),
    };

    if (validated.id) {
      const { data: existing } = await supabase
        .from('gallery_albums')
        .select('*')
        .eq('id', validated.id)
        .single();
      const { error } = await supabase
        .from('gallery_albums')
        .update(payload)
        .eq('id', validated.id);
      if (error) throw error;
      await recordAuditLog(supabase, user, 'UPDATE', 'gallery_albums', validated.id, existing, payload);
    } else {
      const { data: inserted, error } = await supabase
        .from('gallery_albums')
        .insert(payload)
        .select()
        .single();
      if (error) throw error;
      await recordAuditLog(
        supabase,
        user,
        'INSERT',
        'gallery_albums',
        inserted?.id || slug,
        null,
        payload
      );
    }

    revalidatePath('/gallery');
    revalidatePath('/admin/gallery');
    return { success: true as const };
  } catch (err: unknown) {
    return formatAdminActionError(err, 'Failed to save gallery album.');
  }
}

export async function deleteGalleryAlbumAction(id: string) {
  try {
    const { supabase, user, isMock } = await getAuthenticatedAdmin('super_admin');
    if (isMock) return { success: true as const };

    const { data: existing } = await supabase
      .from('gallery_albums')
      .select('*')
      .eq('id', id)
      .single();
    const { error } = await supabase.from('gallery_albums').delete().eq('id', id);
    if (error) throw error;

    await recordAuditLog(supabase, user, 'DELETE', 'gallery_albums', id, existing, null);
    revalidatePath('/gallery');
    revalidatePath('/admin/gallery');
    return { success: true as const };
  } catch (err: unknown) {
    return formatAdminActionError(err, 'Failed to delete gallery album.');
  }
}

const galleryImageSchema = z.object({
  album_id: z.string().min(1, 'Album is required'),
  image_url: z.string().min(1, 'Image URL is required'),
  alt_text: z.string().min(3, 'Mandatory Alt Text is required for accessibility'),
  caption: z.string().optional().default(''),
  display_order: z.number().default(0),
});

export async function saveGalleryImageAction(data: z.infer<typeof galleryImageSchema>) {
  try {
    const { supabase, user, isMock } = await getAuthenticatedAdmin('editor');
    const validated = galleryImageSchema.parse(data);
    if (isMock) return { success: true as const };

    const { data: inserted, error } = await supabase
      .from('gallery_images')
      .insert(validated)
      .select()
      .single();
    if (error) throw error;

    await recordAuditLog(
      supabase,
      user,
      'INSERT',
      'gallery_images',
      inserted?.id || validated.album_id,
      null,
      validated
    );
    revalidatePath('/gallery');
    revalidatePath('/admin/gallery');
    return { success: true as const, image: inserted };
  } catch (err: unknown) {
    return formatAdminActionError(err, 'Failed to add gallery image.');
  }
}

export async function deleteGalleryImageAction(id: string) {
  try {
    const { supabase, user, isMock } = await getAuthenticatedAdmin('editor');
    if (isMock) return { success: true as const };

    const { data: existing } = await supabase
      .from('gallery_images')
      .select('*')
      .eq('id', id)
      .single();
    const { error } = await supabase.from('gallery_images').delete().eq('id', id);
    if (error) throw error;

    await recordAuditLog(supabase, user, 'DELETE', 'gallery_images', id, existing, null);
    revalidatePath('/gallery');
    revalidatePath('/admin/gallery');
    return { success: true as const };
  } catch (err: unknown) {
    return formatAdminActionError(err, 'Failed to delete gallery image.');
  }
}

// ==============================================================================
// 12. BLOG MANAGEMENT (Editor / Super Admin)
// ==============================================================================

const blogPostSchema = z
  .object({
    id: z.string().optional(),
    title: z.string().min(3, 'Please enter an article title (at least 3 characters)'),
    slug: z.string().optional(),
    excerpt: z.string().min(10, 'Please enter a short summary (at least 10 characters)'),
    content: z.string().min(10, 'Please enter the article content'),
    cover_image_url: z.string().optional().default(''),
    cover_image_alt: z.string().optional().default(''),
    author_name: z.string().min(2, 'Please enter an author name'),
    published_at: z.string().min(8, 'Please choose a published date'),
    status: z.enum(['draft', 'published']),
  })
  .superRefine((val, ctx) => {
    const hasImage = val.cover_image_url.trim().length > 0;
    const isPublished = val.status === 'published';
    if ((isPublished || hasImage) && val.cover_image_alt.trim().length < 3) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['cover_image_alt'],
        message: 'Please add a short description of the image (alt text).',
      });
    }
  });

export async function saveBlogPostAction(data: z.infer<typeof blogPostSchema>) {
  try {
    const { supabase, user, isMock } = await getAuthenticatedAdmin('editor');
    const validated = blogPostSchema.parse(data);
    const cleanContent = sanitizeRichHtml(validated.content);
    if (isMock) return { success: true as const, content: cleanContent };

    const slug =
      validated.slug && validated.slug.trim().length > 0
        ? validated.slug.trim()
        : validated.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');

    const payload = {
      title: validated.title,
      slug,
      excerpt: validated.excerpt,
      content: cleanContent,
      cover_image_url: validated.cover_image_url,
      cover_image_alt: validated.cover_image_alt,
      author_name: validated.author_name,
      published_at: validated.published_at,
      status: validated.status,
      updated_at: new Date().toISOString(),
    };

    if (validated.id) {
      const { data: existing } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('id', validated.id)
        .single();
      const { error } = await supabase
        .from('blog_posts')
        .update(payload)
        .eq('id', validated.id);
      if (error) throw error;
      await recordAuditLog(supabase, user, 'UPDATE', 'blog_posts', validated.id, existing, payload);
    } else {
      const { data: inserted, error } = await supabase
        .from('blog_posts')
        .insert(payload)
        .select()
        .single();
      if (error) throw error;
      await recordAuditLog(
        supabase,
        user,
        'INSERT',
        'blog_posts',
        inserted?.id || slug,
        null,
        payload
      );
    }

    revalidatePath('/');
    revalidatePath('/blog');
    revalidatePath(`/blog/${slug}`);
    revalidatePath('/admin/blog');
    return { success: true as const, content: cleanContent };
  } catch (err: unknown) {
    return formatAdminActionError(err, 'Failed to save blog post.');
  }
}

export async function deleteBlogPostAction(id: string) {
  try {
    const { supabase, user, isMock } = await getAuthenticatedAdmin('super_admin');
    if (isMock) return { success: true as const };

    const { data: existing } = await supabase
      .from('blog_posts')
      .select('*')
      .eq('id', id)
      .single();
    const { error } = await supabase.from('blog_posts').delete().eq('id', id);
    if (error) throw error;

    await recordAuditLog(supabase, user, 'DELETE', 'blog_posts', id, existing, null);
    revalidatePath('/');
    revalidatePath('/blog');
    revalidatePath('/admin/blog');
    return { success: true as const };
  } catch (err: unknown) {
    return formatAdminActionError(err, 'Failed to delete blog post.');
  }
}
