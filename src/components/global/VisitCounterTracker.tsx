'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const SESSION_FLAG_KEY = 'ohcc_visit_counted';

export function VisitCounterTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith('/admin')) return;

    try {
      if (typeof window === 'undefined' || !window.sessionStorage) return;
      if (window.sessionStorage.getItem(SESSION_FLAG_KEY) === '1') return;

      window.sessionStorage.setItem(SESSION_FLAG_KEY, '1');
      fetch('/api/visits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: pathname }),
        keepalive: true,
      }).catch(() => {
        // Silently ignore network errors; counter hides gracefully if DB is unreachable
      });
    } catch {
      // sessionStorage may be blocked in strict privacy contexts
    }
  }, [pathname]);

  return null;
}
