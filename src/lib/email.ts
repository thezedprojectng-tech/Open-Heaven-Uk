import { Resend } from 'resend';
import { createClient } from '@/lib/supabase/server';

/**
 * Sends a notification email via Resend to the address configured in site_settings.
 * Fails silently with a logged error if RESEND_API_KEY is missing or empty.
 */
export async function sendSubmissionNotification(formType: string, summary: string, details?: string) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || apiKey.trim().length === 0) {
    console.error(`[EMAIL NOTIFICATION] RESEND_API_KEY is missing; skipping notification for ${formType}.`);
    return { sent: false, reason: 'missing_api_key' };
  }

  try {
    let recipient = process.env.ADMIN_NOTIFICATION_EMAIL || 'info@openheavens.org.uk';

    try {
      const supabase = await createClient();
      const { data } = await supabase.from('site_settings').select('contact_email').eq('id', 1).single();
      if (data?.contact_email) {
        recipient = data.contact_email;
      }
    } catch {
      // Fallback to env/default if site_settings lookup fails
    }

    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: 'Open Heavens Website <onboarding@resend.dev>',
      to: [recipient],
      subject: `[Open Heavens] New ${formType.replace('_', ' ')} submission`,
      text: `${summary}\n\n${details || ''}\n\nView and manage this submission in /admin/submissions.`,
    });

    if (error) {
      console.error('[EMAIL NOTIFICATION] Resend API error:', error);
      return { sent: false, reason: error.message };
    }

    return { sent: true };
  } catch (err) {
    console.error('[EMAIL NOTIFICATION] Unexpected error sending email:', err);
    return { sent: false, reason: 'unexpected_error' };
  }
}
