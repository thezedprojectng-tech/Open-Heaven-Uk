'use client';

import React, { useState } from 'react';
import { Save, FileText } from 'lucide-react';
import { ManagedPage } from '@/types';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { AdminButton } from '@/components/admin/AdminButton';
import { EmptyState } from '@/components/admin/EmptyState';
import { AdminField, ADMIN_INPUT_CLASS } from '@/components/admin/AdminField';
import { TiptapEditor } from '@/components/admin/TiptapEditor';
import { MediaPicker } from '@/components/admin/MediaPicker';
import { AdminToast, ToastMessage } from '@/components/admin/AdminToast';
import { savePageAction } from '@/lib/actions/admin';
import { scrollToFirstAdminError } from '@/lib/validation/admin-errors';

export function PagesManager({ initialPages }: { initialPages: ManagedPage[] }) {
  const [pages, setPages] = useState<ManagedPage[]>(initialPages);
  const [selectedSlug, setSelectedSlug] = useState<string>(initialPages[0]?.slug || 'about');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [featuredUrl, setFeaturedUrl] = useState('');
  const [featuredAlt, setFeaturedAlt] = useState('');

  const currentPage = pages.find((p) => p.slug === selectedSlug) || pages[0];

  function updateField(field: keyof ManagedPage, value: string) {
    setPages(
      pages.map((p) =>
        p.slug === selectedSlug ? { ...p, [field]: value, updated_at: new Date().toISOString() } : p
      )
    );
  }

  async function handleSave() {
    if (!currentPage) return;
    setFieldErrors({});
    setSaving(true);
    try {
      const res = await savePageAction(currentPage.slug, {
        title: currentPage.title,
        summary: currentPage.summary || '',
        content: currentPage.content,
        meta_description: currentPage.meta_description || '',
      });
      if (!res.success) {
        if (res.fieldErrors) {
          setFieldErrors(res.fieldErrors);
          scrollToFirstAdminError();
        }
        setToast({
          id: Date.now().toString(),
          type: 'error',
          message: res.error || 'Failed to save page.',
        });
        return;
      }
      if (res.content) {
        updateField('content', res.content);
      }
      setToast({
        id: Date.now().toString(),
        type: 'success',
        message: `"${currentPage.title}" saved & sanitised.`,
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Page Content"
        description="Edit About, I'm New, Privacy Policy, Cookie Policy, and Safeguarding. HTML is sanitised on save and render."
        action={
          <AdminButton
            variant="primary"
            onClick={handleSave}
            loading={saving}
            disabled={!currentPage}
            icon={<Save className="w-4 h-4" aria-hidden="true" />}
          >
            Save page changes
          </AdminButton>
        }
      />

      {/* Page Tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Managed pages">
        {pages.map((p) => (
          <button
            key={p.slug}
            type="button"
            role="tab"
            aria-selected={selectedSlug === p.slug}
            onClick={() => setSelectedSlug(p.slug)}
            className={`h-9 px-3.5 rounded-[8px] text-[13px] font-medium transition-colors ${
              selectedSlug === p.slug
                ? 'bg-[var(--a-primary-soft)] text-[var(--a-primary)] font-semibold'
                : 'bg-[var(--a-surface)] text-[var(--a-muted)] border border-[var(--a-border)] hover:text-[var(--a-ink)]'
            }`}
          >
            {p.title}
          </button>
        ))}
      </div>

      {!currentPage ? (
        <div className="admin-card">
          <EmptyState
            icon={<FileText className="w-6 h-6 text-[var(--a-blue)]" aria-hidden="true" />}
            title="No managed pages found"
            description="Run setup.sql to seed default pages."
          />
        </div>
      ) : (
        <div className="admin-card p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AdminField label="Page Title" htmlFor="pg-title" required error={fieldErrors.title}>
              <input
                id="pg-title"
                required
                value={currentPage.title}
                onChange={(e) => updateField('title', e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>
            <AdminField label="Short Summary" htmlFor="pg-summary" error={fieldErrors.summary}>
              <input
                id="pg-summary"
                value={currentPage.summary || ''}
                onChange={(e) => updateField('summary', e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>
          </div>

          <AdminField label="SEO Meta Description" htmlFor="pg-meta" error={fieldErrors.meta_description}>
            <input
              id="pg-meta"
              value={currentPage.meta_description || ''}
              onChange={(e) => updateField('meta_description', e.target.value)}
              placeholder="Appears in search engine results..."
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>

          <AdminField label="Body Content" required error={fieldErrors.content}>
            <TiptapEditor
              value={currentPage.content}
              onChange={(html) => updateField('content', html)}
            />
          </AdminField>

          <div className="pt-4 border-t border-[var(--a-border)] space-y-2">
            <p className="text-[14px] font-medium text-[var(--a-ink)]">
              Media Library Reference
            </p>
            <p className="text-[12px] text-[var(--a-muted)]">
              Upload or select an image to copy its URL into your page content.
            </p>
            <MediaPicker
              label="Reference Image"
              value={featuredUrl}
              altValue={featuredAlt}
              onSelect={({ url, alt }) => {
                setFeaturedUrl(url);
                setFeaturedAlt(alt);
              }}
            />
            {featuredUrl && (
              <p className="text-[12px] font-mono text-[var(--a-muted)] break-all">
                Selected URL: {featuredUrl}
              </p>
            )}
          </div>
        </div>
      )}

      <AdminToast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
