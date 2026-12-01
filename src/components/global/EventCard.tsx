import React from 'react';
import { Calendar, Clock, MapPin } from 'lucide-react';
import Link from 'next/link';
import { EventItem } from '@/types';
import { formatDate } from '@/lib/utils';
import { CTAButton } from '@/components/ui/CTAButton';

interface EventCardProps {
  event: EventItem;
}

export function EventCard({ event }: EventCardProps) {
  return (
    <article className="border border-line rounded-2xl p-6 sm:p-7 bg-surface/60 text-ink flex flex-col justify-between hover:border-accent/40 transition-colors shadow-xs">
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs font-mono font-semibold text-accent">
          <span className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            {formatDate(event.date)}
          </span>
          <span className="flex items-center gap-1.5 text-muted">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {event.start_time} - {event.end_time}
          </span>
        </div>

        <h3 className="font-display text-xl font-bold text-ink tracking-tight">
          <Link href={`/events/${event.slug}`} className="hover:text-accent transition-colors">
            {event.title}
          </Link>
        </h3>

        <p className="font-body text-sm text-muted line-clamp-3 leading-relaxed">
          {event.description}
        </p>

        <div className="flex items-center gap-1.5 text-xs text-muted pt-2 font-mono">
          <MapPin className="h-3.5 w-3.5 text-accent shrink-0" aria-hidden="true" />
          <span>{event.venue}</span>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-line flex items-center justify-between">
        <Link
          href={`/events/${event.slug}`}
          className="text-xs font-semibold text-ink hover:text-accent transition-colors"
        >
          Event details →
        </Link>
        {event.registration_url && (
          <CTAButton href={event.registration_url} size="sm" variant="outline">
            Register
          </CTAButton>
        )}
      </div>
    </article>
  );
}
