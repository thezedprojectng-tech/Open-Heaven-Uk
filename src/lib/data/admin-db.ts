import { createClient } from '@/lib/supabase/server';
import {
  mockEvents,
  mockMinistries,
  mockHomeGroups,
  mockLeaders,
  mockSermons,
  mockSeries,
  mockYoungSaintsClasses,
  mockPages,
  mockSiteSettings,
  mockServiceTimes,
  mockGalleryAlbums,
  mockBlogPosts,
} from './mock-data';
import {
  EventItem,
  Ministry,
  HomeGroup,
  Leader,
  Sermon,
  SermonSeries,
  YoungSaintsClass,
  ManagedPage,
  SiteSettings,
  ServiceTime,
  FormSubmission,
  AuditLogEntry,
  Profile,
  Role,
  GalleryAlbum,
  BlogPost,
} from '@/types';
import { MediaRecord } from '@/lib/actions/media';

const isMock = () => process.env.NEXT_PUBLIC_USE_MOCK === 'true';

export async function getCurrentAdminContext(): Promise<{
  role: Role;
  userId: string;
  email: string;
}> {
  if (isMock()) {
    return { role: 'super_admin', userId: 'mock-admin-id', email: 'admin@openheavens.org.uk' };
  }
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { role: 'editor', userId: '', email: '' };
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();
  return {
    role: (profile?.role as Role) || 'editor',
    userId: user.id,
    email: user.email || '',
  };
}

export async function getAdminDashboardData() {
  if (isMock()) {
    return {
      newSubmissionsCount: 3,
      upcomingEventsCount: mockEvents.filter((e) => e.status === 'published').length,
      activeGroupsCount: mockHomeGroups.filter((g) => g.is_active).length,
      sermonsCount: mockSermons.length,
      latestSermon: mockSermons[0] || null,
      upcomingEvents: mockEvents.slice(0, 5),
      recentActivity: [] as AuditLogEntry[],
      totalVisits: null as number | null,
    };
  }

  const supabase = await createClient();
  const today = new Date().toISOString().split('T')[0];

  const [
    { count: newSubmissionsCount },
    { count: upcomingEventsCount },
    { count: activeGroupsCount },
    { count: sermonsCount },
    { data: latestSermon },
    { data: upcomingEvents },
    { data: recentActivity },
    { data: siteStats },
    { data: siteSettingsRow },
  ] = await Promise.all([
    supabase.from('form_submissions').select('*', { count: 'exact', head: true }).eq('status', 'new'),
    supabase
      .from('events')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'published')
      .gte('date', today),
    supabase.from('home_groups').select('*', { count: 'exact', head: true }).eq('is_active', true),
    supabase.from('sermons').select('*', { count: 'exact', head: true }),
    supabase
      .from('sermons')
      .select('*')
      .order('date', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('events')
      .select('*')
      .eq('status', 'published')
      .gte('date', today)
      .order('date', { ascending: true })
      .limit(5),
    supabase
      .from('audit_log')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(8),
    supabase.from('site_stats').select('total_visits').eq('id', 1).maybeSingle(),
    supabase.from('site_settings').select('visit_starting_count').eq('id', 1).maybeSingle(),
  ]);

  const totalVisits =
    siteStats && typeof siteStats.total_visits === 'number'
      ? Math.max(0, siteStats.total_visits + (siteSettingsRow?.visit_starting_count || 0))
      : null;

  return {
    newSubmissionsCount: newSubmissionsCount || 0,
    upcomingEventsCount: upcomingEventsCount || 0,
    activeGroupsCount: activeGroupsCount || 0,
    sermonsCount: sermonsCount || 0,
    latestSermon: (latestSermon as Sermon | null) || null,
    upcomingEvents: (upcomingEvents as EventItem[]) || [],
    recentActivity: (recentActivity as AuditLogEntry[]) || [],
    totalVisits,
  };
}

export async function getAdminEvents(): Promise<EventItem[]> {
  if (isMock()) return mockEvents;
  const supabase = await createClient();
  const { data } = await supabase.from('events').select('*').order('date', { ascending: false });
  return (data as EventItem[]) || [];
}

export async function getAdminMinistries(): Promise<Ministry[]> {
  if (isMock()) return mockMinistries;
  const supabase = await createClient();
  const { data } = await supabase
    .from('ministries')
    .select('*')
    .order('display_order', { ascending: true });
  return (data as Ministry[]) || [];
}

export async function getAdminHomeGroups(): Promise<HomeGroup[]> {
  if (isMock()) return mockHomeGroups;
  const supabase = await createClient();
  const { data } = await supabase.from('home_groups').select('*').order('area', { ascending: true });
  return (data as HomeGroup[]) || [];
}

export async function getAdminSermonsAndSeries(): Promise<{
  sermons: Sermon[];
  series: SermonSeries[];
}> {
  if (isMock()) return { sermons: mockSermons, series: mockSeries };
  const supabase = await createClient();
  const [{ data: sermons }, { data: series }] = await Promise.all([
    supabase.from('sermons').select('*, series:series_id(title)').order('date', { ascending: false }),
    supabase.from('series').select('*').order('title', { ascending: true }),
  ]);
  const mappedSermons = ((sermons as Array<Sermon & { series?: { title?: string } | null }>) || []).map(
    (s) => ({
      ...s,
      series_title: s.series?.title || '',
    })
  );
  return { sermons: mappedSermons, series: (series as SermonSeries[]) || [] };
}

export async function getAdminYoungSaints(): Promise<{
  classes: YoungSaintsClass[];
  leadName: string;
  leadEmail: string;
}> {
  if (isMock()) {
    return {
      classes: mockYoungSaintsClasses,
      leadName: mockSiteSettings.safeguarding_lead_name,
      leadEmail: mockSiteSettings.safeguarding_lead_email,
    };
  }
  const supabase = await createClient();
  const [{ data: classes }, { data: settings }] = await Promise.all([
    supabase.from('young_saints_classes').select('*').order('display_order', { ascending: true }),
    supabase
      .from('site_settings')
      .select('safeguarding_lead_name, safeguarding_lead_email')
      .eq('id', 1)
      .maybeSingle(),
  ]);
  return {
    classes: (classes as YoungSaintsClass[]) || [],
    leadName: settings?.safeguarding_lead_name || 'Sarah Jenkins',
    leadEmail: settings?.safeguarding_lead_email || 'safeguarding@openheavens.org.uk',
  };
}

export async function getAdminLeaders(): Promise<Leader[]> {
  if (isMock()) return mockLeaders;
  const supabase = await createClient();
  const { data } = await supabase
    .from('leaders')
    .select('*')
    .order('display_order', { ascending: true });
  return (data as Leader[]) || [];
}

export async function getAdminPages(): Promise<ManagedPage[]> {
  if (isMock()) return Object.values(mockPages);
  const supabase = await createClient();
  const { data } = await supabase.from('pages').select('*').order('slug', { ascending: true });
  return (data as ManagedPage[]) || [];
}

export async function getAdminMediaWithStatus(): Promise<{
  items: MediaRecord[];
  error: string | null;
}> {
  if (isMock()) {
    return {
      items: [
        {
          id: 'mock-1',
          filename: 'church-pew.jpg',
          file_path: '/church-pew.jpg',
          public_url: '/church-pew.jpg',
          file_size: 142000,
          mime_type: 'image/jpeg',
          alt_text: 'Warm sunlit wooden church pews',
          created_at: new Date().toISOString(),
        },
      ],
      error: null,
    };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('media')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('[ADMIN MEDIA LOAD ERROR]', {
        code: error.code,
        message: error.message,
        details: error.details,
      });
      const friendly =
        error.code === '42501' || error.message.toLowerCase().includes('permission denied')
          ? 'Database permission denied for the media table. Please run the latest supabase/setup.sql grants in Supabase.'
          : 'Could not load the Media Library from the database.';
      return { items: [], error: friendly };
    }

    const items: MediaRecord[] = (data || []).map((row) => ({
      id: row.id,
      filename: row.filename,
      file_path: row.file_path,
      public_url:
        row.public_url ||
        (row.file_path.startsWith('/')
          ? row.file_path
          : supabase.storage.from('media').getPublicUrl(row.file_path).data.publicUrl),
      file_size: row.file_size,
      mime_type: row.mime_type,
      alt_text: row.alt_text,
      created_at: row.created_at,
    }));

    return { items, error: null };
  } catch (err) {
    console.error('[ADMIN MEDIA UNEXPECTED ERROR]', err);
    return { items: [], error: 'Could not load the Media Library from the database.' };
  }
}

export async function getAdminMedia(): Promise<MediaRecord[]> {
  const { items } = await getAdminMediaWithStatus();
  return items;
}

export async function getAdminSettingsAndServiceTimes(): Promise<{
  settings: SiteSettings;
  serviceTimes: ServiceTime[];
}> {
  if (isMock()) return { settings: mockSiteSettings, serviceTimes: mockServiceTimes };
  const supabase = await createClient();
  const [{ data: settings }, { data: serviceTimes }] = await Promise.all([
    supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
    supabase.from('service_times').select('*').order('display_order', { ascending: true }),
  ]);
  return {
    settings: (settings as SiteSettings) || mockSiteSettings,
    serviceTimes: (serviceTimes as ServiceTime[]) || [],
  };
}

export async function getAdminSubmissions(): Promise<{
  submissions: FormSubmission[];
  staff: Array<{ id: string; full_name: string; email?: string }>;
}> {
  if (isMock()) {
    return {
      submissions: [],
      staff: [{ id: 'mock-admin-id', full_name: 'Church Administrator', email: 'admin@openheavens.org.uk' }],
    };
  }
  const supabase = await createClient();
  const [{ data: submissions }, { data: staff }] = await Promise.all([
    supabase.from('form_submissions').select('*').order('created_at', { ascending: false }),
    supabase.from('profiles').select('id, full_name, email').eq('is_active', true),
  ]);
  return {
    submissions: (submissions as FormSubmission[]) || [],
    staff: (staff as Array<{ id: string; full_name: string; email?: string }>) || [],
  };
}

export async function getAdminUsers(): Promise<Profile[]> {
  if (isMock()) {
    return [
      {
        id: 'u-1',
        email: 'admin@openheavens.org.uk',
        full_name: 'Church Administrator',
        role: 'super_admin',
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ];
  }
  const supabase = await createClient();
  const { data } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: true });
  return (data as Profile[]) || [];
}

export async function getAdminAuditLogs(): Promise<AuditLogEntry[]> {
  if (isMock()) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from('audit_log')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200);
  return (data as AuditLogEntry[]) || [];
}

export async function getAdminGalleryAlbums(): Promise<GalleryAlbum[]> {
  if (isMock()) return mockGalleryAlbums;
  const supabase = await createClient();
  const { data } = await supabase
    .from('gallery_albums')
    .select('*, images:gallery_images(*)')
    .order('display_order', { ascending: true });
  return ((data as GalleryAlbum[]) || []).map((album) => ({
    ...album,
    images: (album.images || []).sort((a, b) => (a.display_order || 0) - (b.display_order || 0)),
  }));
}

export async function getAdminBlogPosts(): Promise<BlogPost[]> {
  if (isMock()) return mockBlogPosts;
  const supabase = await createClient();
  const { data } = await supabase
    .from('blog_posts')
    .select('*')
    .order('published_at', { ascending: false });
  return (data as BlogPost[]) || [];
}
