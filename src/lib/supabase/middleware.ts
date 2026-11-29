import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

const SUPER_ADMIN_ROUTES = ['/admin/users', '/admin/settings', '/admin/audit-log'];
const PUBLIC_ADMIN_ROUTES = ['/admin/login', '/admin/reset-password'];

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const pathname = request.nextUrl.pathname;
  const isAdminRoute = pathname.startsWith('/admin');
  const isPublicAdminRoute = PUBLIC_ADMIN_ROUTES.some((route) => pathname.startsWith(route));

  // In mock mode, allow local UI preview without Supabase
  if (process.env.NEXT_PUBLIC_USE_MOCK === 'true') {
    return supabaseResponse;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey || supabaseUrl.includes('your-project')) {
    if (isAdminRoute && !isPublicAdminRoute) {
      const url = request.nextUrl.clone();
      url.pathname = '/admin/login';
      url.searchParams.set('error', 'config');
      return NextResponse.redirect(url);
    }
    return supabaseResponse;
  }

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: Array<{ name: string; value: string; options?: CookieOptions }>) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (!isAdminRoute) {
    return supabaseResponse;
  }

  // If unauthenticated on a protected admin route, redirect cleanly to login
  if (!user || authError) {
    if (isPublicAdminRoute) {
      return supabaseResponse;
    }
    const url = request.nextUrl.clone();
    url.pathname = '/admin/login';
    const hadSessionCookie = request.cookies
      .getAll()
      .some((c) => c.name.startsWith('sb-') && c.name.includes('auth-token'));
    if (hadSessionCookie || authError) {
      url.searchParams.set('reason', 'expired');
    }
    return NextResponse.redirect(url);
  }

  // Authenticated user: verify active profile and role
  const { data: profile } = await supabase
    .from('profiles')
    .select('role, is_active, force_password_change')
    .eq('id', user.id)
    .single();

  const hasValidRole = profile && (profile.role === 'editor' || profile.role === 'super_admin');
  const isActive = profile?.is_active !== false;

  if (!profile || !hasValidRole || !isActive) {
    if (isPublicAdminRoute) {
      return supabaseResponse;
    }
    const url = request.nextUrl.clone();
    url.pathname = '/admin/login';
    url.searchParams.set('error', !isActive ? 'deactivated' : 'unauthorized');
    return NextResponse.redirect(url);
  }

  // Force password change on first login if flagged
  if (profile.force_password_change && pathname !== '/admin/change-password') {
    const url = request.nextUrl.clone();
    url.pathname = '/admin/change-password';
    return NextResponse.redirect(url);
  }

  // Redirect already-authenticated active admins away from /admin/login
  if (pathname === '/admin/login') {
    const url = request.nextUrl.clone();
    url.pathname = '/admin';
    return NextResponse.redirect(url);
  }

  // Restrict super_admin-only routes
  if (
    SUPER_ADMIN_ROUTES.some((route) => pathname.startsWith(route)) &&
    profile.role !== 'super_admin'
  ) {
    const url = request.nextUrl.clone();
    url.pathname = '/admin';
    url.searchParams.set('error', 'forbidden');
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
