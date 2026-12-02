import { ZodError } from 'zod';

export type AdminActionFailure = {
  success: false;
  error: string;
  fieldErrors?: Record<string, string>;
};

const ALT_TEXT_FIELDS = new Set([
  'image_alt',
  'photo_alt',
  'cover_image_alt',
  'alt_text',
]);

const FIELD_LABELS: Record<string, string> = {
  title: 'title',
  name: 'name',
  role: 'role',
  bio: 'biography',
  description: 'description',
  excerpt: 'excerpt',
  content: 'content',
  date: 'date',
  start_time: 'start time',
  end_time: 'end time',
  venue: 'venue',
  times: 'meeting times',
  location: 'location',
  area: 'area',
  day_of_week: 'day of the week',
  meeting_time: 'meeting time',
  leader_name: 'leader name',
  speaker: 'speaker name',
  youtube_url: 'YouTube URL',
  author_name: 'author name',
  published_at: 'published date',
  age_range: 'age range',
  time: 'time',
  room: 'room',
  email: 'email address',
  contact_email: 'contact email',
  primary_phone: 'primary phone',
  church_name: 'church name',
  charity_number: 'charity number',
  address_line1: 'address',
  city: 'city',
  postcode: 'postcode',
  bank_name: 'bank name',
  bank_account_name: 'account name',
  bank_sort_code: 'sort code',
  bank_account_number: 'account number',
  gift_aid_notice: 'Gift Aid notice',
  image_url: 'image',
};

function toFriendlyIssueMessage(field: string, rawMessage: string): string {
  if (ALT_TEXT_FIELDS.has(field)) {
    return 'Please add a short description of the image (alt text).';
  }

  const lower = rawMessage.toLowerCase();
  if (lower.includes('invalid email')) {
    return 'Please enter a valid email address.';
  }
  if (lower.includes('invalid url')) {
    return 'Please enter a valid web address (starting with https://).';
  }
  if (lower.includes('expected string') || lower.includes('required')) {
    const label = FIELD_LABELS[field] || field.replace(/_/g, ' ');
    return `Please enter a ${label}.`;
  }
  if (rawMessage.startsWith('String must contain at least')) {
    const label = FIELD_LABELS[field] || field.replace(/_/g, ' ');
    return `Please enter a longer ${label}.`;
  }

  return rawMessage.endsWith('.') ? rawMessage : `${rawMessage}.`;
}

export function formatAdminActionError(
  err: unknown,
  fallbackMessage: string
): AdminActionFailure {
  if (err instanceof ZodError) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of err.issues) {
      const field = issue.path[0] ? String(issue.path[0]) : 'form';
      if (!fieldErrors[field]) {
        fieldErrors[field] = toFriendlyIssueMessage(field, issue.message);
      }
    }
    const firstMessage =
      Object.values(fieldErrors)[0] ||
      'Please check the highlighted fields and try again.';
    return {
      success: false,
      error: firstMessage,
      fieldErrors,
    };
  }

  if (err instanceof Error) {
    const msg = err.message.trim();
    if (!msg || msg.startsWith('[') || msg.startsWith('{')) {
      return { success: false, error: fallbackMessage };
    }
    return { success: false, error: msg };
  }

  return { success: false, error: fallbackMessage };
}

export function scrollToFirstAdminError(container?: HTMLElement | null) {
  if (typeof window === 'undefined') return;
  window.requestAnimationFrame(() => {
    const root = container || document;
    const errorEl = root.querySelector('[data-field-error="true"]') as HTMLElement | null;
    if (!errorEl) return;
    errorEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const input = errorEl.querySelector(
      'input, textarea, select'
    ) as HTMLElement | null;
    if (input && typeof input.focus === 'function') {
      input.focus({ preventScroll: true });
    }
  });
}
