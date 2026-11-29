import React from 'react';

export default function AdminLoading() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading admin content">
      <div className="space-y-2">
        <div className="h-7 w-56 rounded-[8px] bg-[var(--a-border)]" />
        <div className="h-4 w-80 rounded-[8px] bg-[var(--a-border)]/70" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="admin-card h-36 p-5 space-y-3">
            <div className="h-10 w-10 rounded-[10px] bg-[var(--a-bg)]" />
            <div className="h-7 w-14 rounded-[6px] bg-[var(--a-bg)]" />
            <div className="h-3 w-32 rounded-[6px] bg-[var(--a-bg)]" />
          </div>
        ))}
      </div>
      <div className="admin-card h-64 p-6 space-y-4">
        <div className="h-4 w-40 rounded-[6px] bg-[var(--a-bg)]" />
        <div className="space-y-2.5">
          <div className="h-12 w-full rounded-[8px] bg-[var(--a-bg)]" />
          <div className="h-12 w-full rounded-[8px] bg-[var(--a-bg)]" />
          <div className="h-12 w-full rounded-[8px] bg-[var(--a-bg)]" />
        </div>
      </div>
    </div>
  );
}
