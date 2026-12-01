import React from 'react';
import Link from 'next/link';
import {
  getAdminDashboardData,
  getAdminEvents,
  getAdminSubmissions,
  getCurrentAdminContext,
} from '@/lib/data/admin-db';
import { StatCard } from '@/components/admin/StatCard';
import { StatusBadge } from '@/components/admin/StatusBadge';
import { EmptyState } from '@/components/admin/EmptyState';
import { AdminButton } from '@/components/admin/AdminButton';
import {
  Calendar,
  Inbox,
  Users2,
  Video,
  Plus,
  Clock,
  Activity,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  MapPin,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function getFirstName(email: string): string {
  if (!email) return 'Team';
  const local = email.split('@')[0] || 'Team';
  if (local.toLowerCase() === 'admin' || local.toLowerCase() === 'info') {
    return 'Admin';
  }
  const first = local.split(/[._-]/)[0] || local;
  return first.charAt(0).toUpperCase() + first.slice(1);
}

function formatTimeAgo(dateStr: string): string {
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

function formatDateChip(dateStr: string): { month: string; day: string } {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) {
    return { month: 'TBA', day: '--' };
  }
  return {
    month: d.toLocaleDateString('en-GB', { month: 'short' }).toUpperCase(),
    day: d.toLocaleDateString('en-GB', { day: '2-digit' }),
  };
}

function formatAuditSentence(
  userEmail: string | undefined,
  action: string,
  entityType: string
): string {
  const actor = userEmail ? getFirstName(userEmail) : 'System';
  const cleanEntity = entityType.replace(/_/g, ' ');
  const verbMap: Record<string, string> = {
    create: 'created a',
    update: 'updated',
    delete: 'removed a',
    invite: 'invited a user to',
    login: 'signed into',
  };
  const verb = verbMap[action.toLowerCase()] || `${action.toLowerCase()}d`;
  return `${actor} ${verb} ${cleanEntity}`;
}

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const [{ error }, ctx, data, allEvents, submissionsRes] = await Promise.all([
    searchParams,
    getCurrentAdminContext(),
    getAdminDashboardData(),
    getAdminEvents(),
    getAdminSubmissions(),
  ]);

  const firstName = getFirstName(ctx.email);
  const todayFormatted = new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const unreadSubmissions = submissionsRes.submissions
    .filter((s) => s.status === 'new')
    .slice(0, 5);
  const draftEvents = allEvents.filter((e) => e.status === 'draft').slice(0, 3);
  const incompleteEvents = allEvents
    .filter((e) => e.status === 'published' && (!e.venue?.trim() || !e.start_time?.trim()))
    .slice(0, 3);

  const attentionCount =
    data.newSubmissionsCount + draftEvents.length + incompleteEvents.length;

  const attentionSummary =
    data.newSubmissionsCount > 0
      ? `${data.newSubmissionsCount} new ${
          data.newSubmissionsCount === 1 ? 'submission' : 'submissions'
        } to review${draftEvents.length > 0 ? ` and ${draftEvents.length} draft events` : ''}.`
      : draftEvents.length > 0
      ? `${draftEvents.length} draft ${
          draftEvents.length === 1 ? 'event' : 'events'
        } awaiting publish.`
      : 'Everything is up to date — no urgent items right now.';

  return (
    <div className="space-y-6">
      {error === 'forbidden' && (
        <div
          className="p-4 rounded-[12px] border border-[var(--a-danger)]/30 bg-[var(--a-danger-soft)] text-[var(--a-danger-text)] text-[14px] font-medium flex items-center gap-2.5"
          role="alert"
        >
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Access denied: Super Administrator privileges are required for that section.</span>
        </div>
      )}

      {/* Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <p className="text-[13px] font-medium text-[var(--a-muted)]">{todayFormatted}</p>
          <h1 className="text-[26px] sm:text-[30px] font-bold text-[var(--a-ink)] admin-page-title">
            {getGreeting()}, {firstName}
          </h1>
          <p className="text-[14px] text-[var(--a-muted)]">{attentionSummary}</p>
        </div>
      </div>

      {/* 4 Colour-Coded Stat Cards */}
      <section aria-label="Key metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          href="/admin/submissions"
          label="New Inquiries"
          value={data.newSubmissionsCount}
          detail="Unread submissions in inbox"
          tone="pink"
          icon={<Inbox className="w-5 h-5" aria-hidden="true" />}
        />
        <StatCard
          href="/admin/events"
          label="Upcoming Events"
          value={data.upcomingEventsCount}
          detail="Active events published"
          tone="blue"
          icon={<Calendar className="w-5 h-5" aria-hidden="true" />}
        />
        <StatCard
          href="/admin/home-groups"
          label="Home Groups"
          value={data.activeGroupsCount}
          detail="Active fellowship locations"
          tone="green"
          icon={<Users2 className="w-5 h-5" aria-hidden="true" />}
        />
        <StatCard
          href="/admin/sermons"
          label="Latest Sermon"
          value={data.latestSermon?.title || 'No sermons yet'}
          detail={`${data.sermonsCount} total sermons recorded`}
          tone="teal"
          icon={<Video className="w-5 h-5" aria-hidden="true" />}
        />
        {typeof data.totalVisits === 'number' && (
          <StatCard
            href="/admin/settings"
            label="Site Visits"
            value={data.totalVisits.toLocaleString('en-GB')}
            detail="Session visits recorded"
            tone="blue"
            icon={<Activity className="w-5 h-5" aria-hidden="true" />}
          />
        )}
      </section>

      {/* Quick Actions (4 buttons, inline left icons, no duplicates) */}
      <section className="admin-card p-5 space-y-3" aria-label="Quick actions">
        <h2 className="text-[15px] font-semibold text-[var(--a-ink)]">Quick Actions</h2>
        <div className="flex flex-wrap items-center gap-3">
          <AdminButton
            href="/admin/events"
            variant="primary"
            icon={<Plus className="w-4 h-4" aria-hidden="true" />}
          >
            Add event
          </AdminButton>
          <AdminButton
            href="/admin/sermons"
            variant="secondary"
            icon={<Plus className="w-4 h-4" aria-hidden="true" />}
          >
            Add sermon
          </AdminButton>
          <AdminButton
            href="/admin/submissions"
            variant="secondary"
            icon={<Inbox className="w-4 h-4" aria-hidden="true" />}
          >
            Review inquiries
          </AdminButton>
          {ctx.role === 'super_admin' ? (
            <AdminButton
              href="/admin/settings"
              variant="secondary"
              icon={<Clock className="w-4 h-4" aria-hidden="true" />}
            >
              Edit service times
            </AdminButton>
          ) : (
            <AdminButton
              href="/admin/pages"
              variant="secondary"
              icon={<Clock className="w-4 h-4" aria-hidden="true" />}
            >
              Edit page content
            </AdminButton>
          )}
        </div>
      </section>

      {/* Needs Attention Card */}
      <section className="admin-card overflow-hidden" aria-label="Needs attention">
        <div className="px-6 py-4 border-b border-[var(--a-border)] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <h2 className="text-[16px] font-semibold text-[var(--a-ink)]">Needs attention</h2>
            {attentionCount > 0 && (
              <span className="px-2 py-0.5 rounded-full text-[12px] font-semibold bg-[var(--a-pink-soft)] text-[var(--a-pink-text)]">
                {attentionCount}
              </span>
            )}
          </div>
          <Link
            href="/admin/submissions"
            className="text-[13px] font-semibold text-[var(--a-primary)] hover:underline inline-flex items-center gap-1"
          >
            <span>Open inbox</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        {unreadSubmissions.length === 0 &&
        draftEvents.length === 0 &&
        incompleteEvents.length === 0 ? (
          <EmptyState
            icon={<CheckCircle2 className="w-6 h-6 text-[var(--a-green)]" aria-hidden="true" />}
            title="All caught up"
            description="No unread submissions, unpublished event drafts, or missing event details."
          />
        ) : (
          <div className="divide-y divide-[var(--a-border)]">
            {unreadSubmissions.map((sub) => (
              <div
                key={sub.id}
                className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-[var(--a-bg)]/60 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="w-2 h-2 rounded-full bg-[var(--a-pink)] shrink-0"
                    aria-hidden="true"
                  />
                  <StatusBadge status={sub.form_type} variant="new" />
                  <div className="min-w-0">
                    <p className="text-[14px] font-medium text-[var(--a-ink)] truncate">
                      {String(sub.payload?.name || sub.payload?.full_name || sub.payload?.email || 'Visitor')}
                    </p>
                    <p className="text-[12px] text-[var(--a-muted)] font-mono">
                      {formatTimeAgo(sub.created_at)}
                    </p>
                  </div>
                </div>
                <AdminButton href="/admin/submissions" variant="secondary" className="h-8 px-3 text-[13px]">
                  Review
                </AdminButton>
              </div>
            ))}

            {draftEvents.map((ev) => (
              <div
                key={`draft-${ev.id}`}
                className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-[var(--a-bg)]/60 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <StatusBadge status="draft" />
                  <div className="min-w-0">
                    <p className="text-[14px] font-medium text-[var(--a-ink)] truncate">
                      {ev.title}
                    </p>
                    <p className="text-[12px] text-[var(--a-muted)]">
                      Event draft awaiting publish
                    </p>
                  </div>
                </div>
                <AdminButton href="/admin/events" variant="secondary" className="h-8 px-3 text-[13px]">
                  Edit event
                </AdminButton>
              </div>
            ))}

            {incompleteEvents.map((ev) => (
              <div
                key={`inc-${ev.id}`}
                className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-[var(--a-bg)]/60 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <StatusBadge status="Missing details" variant="draft" />
                  <div className="min-w-0">
                    <p className="text-[14px] font-medium text-[var(--a-ink)] truncate">
                      {ev.title}
                    </p>
                    <p className="text-[12px] text-[var(--a-muted)]">
                      {!ev.venue ? 'Venue missing' : 'Start time missing'}
                    </p>
                  </div>
                </div>
                <AdminButton href="/admin/events" variant="secondary" className="h-8 px-3 text-[13px]">
                  Complete
                </AdminButton>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Upcoming Events & Recent Activity side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Events */}
        <section className="admin-card overflow-hidden flex flex-col" aria-label="Upcoming events">
          <div className="px-6 py-4 border-b border-[var(--a-border)] flex items-center justify-between gap-4">
            <h2 className="text-[16px] font-semibold text-[var(--a-ink)]">Upcoming Events</h2>
            <Link
              href="/admin/events"
              className="text-[13px] font-semibold text-[var(--a-primary)] hover:underline inline-flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="flex-1 divide-y divide-[var(--a-border)]">
            {data.upcomingEvents.length === 0 ? (
              <EmptyState
                icon={<Calendar className="w-6 h-6 text-[var(--a-blue)]" aria-hidden="true" />}
                title="No upcoming events"
                description="Publish an event so visitors can see what is happening this month."
                action={
                  <AdminButton
                    href="/admin/events"
                    variant="primary"
                    icon={<Plus className="w-4 h-4" aria-hidden="true" />}
                  >
                    Add event
                  </AdminButton>
                }
              />
            ) : (
              data.upcomingEvents.map((ev) => {
                const chip = formatDateChip(ev.date);
                return (
                  <Link
                    key={ev.id}
                    href="/admin/events"
                    className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-[var(--a-bg)]/60 transition-colors"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-11 h-11 rounded-[10px] bg-[var(--a-blue-soft)] text-[var(--a-blue-text)] flex flex-col items-center justify-center shrink-0 leading-none">
                        <span className="text-[10px] font-bold tracking-wider">{chip.month}</span>
                        <span className="text-[15px] font-bold mt-0.5">{chip.day}</span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-[14px] font-semibold text-[var(--a-ink)] truncate">
                          {ev.title}
                        </p>
                        <p className="text-[12px] text-[var(--a-muted)] inline-flex items-center gap-1 truncate max-w-full">
                          <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span className="truncate">{ev.venue || 'Venue TBA'}</span>
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={ev.status} />
                  </Link>
                );
              })
            )}
          </div>
        </section>

        {/* Recent Activity Feed */}
        <section className="admin-card overflow-hidden flex flex-col" aria-label="Recent activity">
          <div className="px-6 py-4 border-b border-[var(--a-border)] flex items-center justify-between gap-4">
            <h2 className="text-[16px] font-semibold text-[var(--a-ink)]">Recent Activity</h2>
            {ctx.role === 'super_admin' && (
              <Link
                href="/admin/audit-log"
                className="text-[13px] font-semibold text-[var(--a-primary)] hover:underline inline-flex items-center gap-1"
              >
                <span>Audit log</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            )}
          </div>

          <div className="flex-1 divide-y divide-[var(--a-border)]">
            {ctx.role !== 'super_admin' ? (
              <EmptyState
                icon={<Activity className="w-6 h-6 text-[var(--a-muted)]" aria-hidden="true" />}
                title="Activity log restricted"
                description="Full audit history is visible to Super Administrators."
              />
            ) : data.recentActivity.length === 0 ? (
              <EmptyState
                icon={<Activity className="w-6 h-6 text-[var(--a-teal)]" aria-hidden="true" />}
                title="No activity recorded yet"
                description="Changes made in the staff portal will appear here in plain English."
              />
            ) : (
              data.recentActivity.map((log) => {
                const actorName = log.user_email ? getFirstName(log.user_email) : 'SY';
                const initials = actorName.slice(0, 2).toUpperCase();
                return (
                  <div
                    key={log.id}
                    className="px-6 py-3.5 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-8 h-8 rounded-full bg-[var(--a-primary-soft)] text-[var(--a-primary)] text-[11px] font-bold flex items-center justify-center shrink-0">
                        {initials}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[13px] font-medium text-[var(--a-ink)] truncate">
                          {formatAuditSentence(log.user_email, log.action, log.entity_type)}
                        </p>
                        <p className="text-[11px] text-[var(--a-muted)] font-mono">
                          {formatTimeAgo(log.created_at)}
                        </p>
                      </div>
                    </div>
                    <StatusBadge
                      status={log.action}
                      variant={
                        log.action === 'delete'
                          ? 'danger'
                          : log.action === 'create'
                          ? 'published'
                          : 'blue'
                      }
                    />
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
