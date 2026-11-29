'use server';

import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { checkRateLimit } from '@/lib/rate-limit';
import { redirect } from 'next/navigation';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

const resetSchema = z.object({
  email: z.string().email('Please enter a valid email address.'),
});

const changePasswordSchema = z
  .object({
    password: z.string().min(8, 'New password must be at least 8 characters.'),
    confirmPassword: z.string().min(8, 'Please confirm your new password.'),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

async function writeAuthAudit(
  userId: string | null,
  email: string,
  action: 'LOGIN' | 'LOGOUT' | 'LOGIN_BLOCKED' | 'PASSWORD_RESET_REQUEST' | 'PASSWORD_CHANGE',
  details?: Record<string, unknown>
) {
  try {
    if (process.env.NEXT_PUBLIC_USE_MOCK === 'true') return;
    const admin = createAdminClient();
    await admin.from('audit_log').insert({
      user_id: userId,
      user_email: email,
      action,
      entity_type: 'auth',
      entity_id: userId || email,
      new_values: details || null,
    });
  } catch (err) {
    console.error('[AUTH AUDIT ERROR]', err);
  }
}

export async function loginAction(formData: { email: string; password: string }) {
  try {
    const rate = await checkRateLimit(5, 10 * 60 * 1000, 'login');
    if (!rate.success) {
      return {
        success: false,
        error: 'Too many login attempts. Please wait 10 minutes before trying again.',
      };
    }

    const validated = loginSchema.parse(formData);

    if (process.env.NEXT_PUBLIC_USE_MOCK === 'true') {
      return { success: true, redirectTo: '/admin' };
    }

    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: validated.email,
      password: validated.password,
    });

    if (error || !data.user) {
      await writeAuthAudit(null, validated.email, 'LOGIN_BLOCKED', {
        reason: error?.message || 'Invalid credentials',
      });
      return { success: false, error: error?.message || 'Invalid email or password.' };
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role, is_active, force_password_change, full_name')
      .eq('id', data.user.id)
      .single();

    if (profileError || !profile || !['editor', 'super_admin'].includes(profile.role)) {
      await supabase.auth.signOut();
      await writeAuthAudit(data.user.id, validated.email, 'LOGIN_BLOCKED', {
        reason: 'No valid admin profile',
      });
      return {
        success: false,
        error: 'Your account does not have staff portal access.',
      };
    }

    if (profile.is_active === false) {
      await supabase.auth.signOut();
      await writeAuthAudit(data.user.id, validated.email, 'LOGIN_BLOCKED', {
        reason: 'Account deactivated',
      });
      return {
        success: false,
        error: 'Your staff account has been deactivated. Contact a Super Administrator.',
      };
    }

    await writeAuthAudit(data.user.id, validated.email, 'LOGIN', {
      role: profile.role,
    });

    if (profile.force_password_change) {
      return { success: true, redirectTo: '/admin/change-password' };
    }

    return { success: true, redirectTo: '/admin' };
  } catch (err: unknown) {
    if (err instanceof z.ZodError) {
      return { success: false, error: err.errors[0]?.message || 'Validation error' };
    }
    return { success: false, error: 'Unable to sign in. Please try again.' };
  }
}

export async function logoutAction() {
  if (process.env.NEXT_PUBLIC_USE_MOCK !== 'true') {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      await writeAuthAudit(user.id, user.email || 'unknown', 'LOGOUT');
    }
    await supabase.auth.signOut();
  }
  redirect('/admin/login');
}

export async function requestPasswordResetAction(email: string) {
  try {
    const rate = await checkRateLimit(3, 15 * 60 * 1000, 'password_reset');
    if (!rate.success) {
      return {
        success: false,
        error: 'Too many reset requests. Please wait 15 minutes before trying again.',
      };
    }

    const validated = resetSchema.parse({ email });

    if (process.env.NEXT_PUBLIC_USE_MOCK === 'true') {
      return {
        success: true,
        message: 'Mock mode: password reset email simulated.',
      };
    }

    const supabase = await createClient();
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
    const { error } = await supabase.auth.resetPasswordForEmail(validated.email, {
      redirectTo: `${siteUrl}/admin/reset-password`,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    await writeAuthAudit(null, validated.email, 'PASSWORD_RESET_REQUEST');
    return {
      success: true,
      message: 'If an account matches that email, a password reset link has been sent.',
    };
  } catch (err: unknown) {
    if (err instanceof z.ZodError) {
      return { success: false, error: err.errors[0]?.message || 'Invalid email' };
    }
    return { success: false, error: 'Unable to send reset email.' };
  }
}

export async function changePasswordAction(data: { password: string; confirmPassword: string }) {
  try {
    const validated = changePasswordSchema.parse(data);

    if (process.env.NEXT_PUBLIC_USE_MOCK === 'true') {
      return { success: true };
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return { success: false, error: 'Session expired. Please sign in again.' };
    }

    const { error: updateError } = await supabase.auth.updateUser({
      password: validated.password,
    });

    if (updateError) {
      return { success: false, error: updateError.message };
    }

    const admin = createAdminClient();
    await admin
      .from('profiles')
      .update({ force_password_change: false, updated_at: new Date().toISOString() })
      .eq('id', user.id);

    await writeAuthAudit(user.id, user.email || 'unknown', 'PASSWORD_CHANGE');
    return { success: true };
  } catch (err: unknown) {
    if (err instanceof z.ZodError) {
      return { success: false, error: err.errors[0]?.message || 'Validation error' };
    }
    return { success: false, error: 'Unable to update password.' };
  }
}
