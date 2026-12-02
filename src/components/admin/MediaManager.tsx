'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, Trash2, Search, FileText, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { AdminButton } from '@/components/admin/AdminButton';
import { EmptyState } from '@/components/admin/EmptyState';
import { AdminToast, ToastMessage } from '@/components/admin/AdminToast';
import { ConfirmDialog } from '@/components/admin/AdminDrawer';
import { AdminField, ADMIN_INPUT_CLASS, ADMIN_SELECT_CLASS } from '@/components/admin/AdminField';
import { uploadMediaAction, deleteMediaAction, MediaRecord } from '@/lib/actions/media';
import { Role } from '@/types';

const PAGE_SIZE = 9;

export function MediaManager({
  initialItems,
  initialError = null,
  userRole,
}: {
  initialItems: MediaRecord[];
  initialError?: string | null;
  userRole: Role;
}) {
  const router = useRouter();
  const [items, setItems] = useState<MediaRecord[]>(initialItems);
  const [file, setFile] = useState<File | null>(null);
  const [altText, setAltText] = useState('');
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'image' | 'pdf'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'name'>('newest');
  const [page, setPage] = useState(1);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MediaRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    return items
      .filter((item) => {
        const matchesSearch =
          item.filename.toLowerCase().includes(search.toLowerCase()) ||
          item.alt_text.toLowerCase().includes(search.toLowerCase());
        const matchesType =
          typeFilter === 'all' ||
          (typeFilter === 'image' && item.mime_type.startsWith('image/')) ||
          (typeFilter === 'pdf' && item.mime_type === 'application/pdf');
        return matchesSearch && matchesType;
      })
      .sort((a, b) => {
        if (sortBy === 'name') return a.filename.localeCompare(b.filename);
        if (sortBy === 'oldest') return a.created_at.localeCompare(b.created_at);
        return b.created_at.localeCompare(a.created_at);
      });
  }, [items, search, typeFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  async function handleUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!file) {
      setToast({ id: Date.now().toString(), type: 'error', message: 'Please choose a file.' });
      return;
    }
    if (altText.trim().length < 3) {
      setToast({
        id: Date.now().toString(),
        type: 'error',
        message: 'Mandatory alt text (min 3 chars) is required.',
      });
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('alt_text', altText.trim());
      const res = await uploadMediaAction(fd);
      if (!res.success || !res.item) {
        setToast({
          id: Date.now().toString(),
          type: 'error',
          message: res.error || 'Upload failed.',
        });
        return;
      }

      setItems((prev) => [res.item!, ...prev]);
      setSortBy('newest');
      setPage(1);
      setAltText('');
      setFile(null);
      (e.target as HTMLFormElement).reset();
      setToast({
        id: Date.now().toString(),
        type: 'success',
        message: 'Uploaded to Supabase Storage & Media Library.',
      });
      router.refresh();
    } finally {
      setUploading(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteMediaAction(deleteTarget.id, deleteTarget.file_path);
      if (!res.success) {
        setToast({
          id: Date.now().toString(),
          type: 'error',
          message: res.error || 'Delete failed.',
        });
        return;
      }
      setItems(items.filter((i) => i.id !== deleteTarget.id));
      setDeleteTarget(null);
      setToast({ id: Date.now().toString(), type: 'success', message: 'Media file deleted.' });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Media Library"
        description="Upload images (auto-resized to WebP, max 5MB) and PDFs to Supabase Storage. Alt text is required."
      />

      {initialError && (
        <div
          className="p-4 rounded-[10px] border border-[var(--a-danger)]/30 bg-[var(--a-danger-soft)] text-[var(--a-danger-text)] text-[13px] font-medium flex items-start gap-2.5"
          role="alert"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{initialError}</span>
        </div>
      )}

      {/* Upload Card */}
      <form onSubmit={handleUpload} noValidate className="admin-card p-6 space-y-4">
        <h2 className="text-[16px] font-semibold text-[var(--a-ink)]">Upload New File</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <AdminField label="File (JPG, PNG, WebP, PDF)" htmlFor="media-file" required>
            <input
              id="media-file"
              type="file"
              required
              accept="image/jpeg,image/png,image/webp,application/pdf"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="block w-full text-[13px] text-[var(--a-muted)] file:mr-3 file:py-2 file:px-3.5 file:rounded-[8px] file:border file:border-[var(--a-border)] file:bg-[var(--a-bg)] file:text-[13px] file:font-semibold file:text-[var(--a-ink)]"
            />
          </AdminField>

          <AdminField label="Alt Text (for accessibility)" htmlFor="media-alt" required>
            <input
              id="media-alt"
              required
              minLength={3}
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="e.g. Congregation worship on Sunday"
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>

          <AdminButton
            type="submit"
            variant="primary"
            loading={uploading}
            icon={<Upload className="w-4 h-4" aria-hidden="true" />}
          >
            Upload file
          </AdminButton>
        </div>
      </form>

      {/* Filter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--a-muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by filename or alt text..."
            aria-label="Search media"
            className={`${ADMIN_INPUT_CLASS} pl-10`}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value as 'all' | 'image' | 'pdf');
              setPage(1);
            }}
            aria-label="Filter by file type"
            className={`${ADMIN_SELECT_CLASS} w-auto`}
          >
            <option value="all">All types</option>
            <option value="image">Images only</option>
            <option value="pdf">PDFs only</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest' | 'name')}
            aria-label="Sort media"
            className={`${ADMIN_SELECT_CLASS} w-auto`}
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="name">Filename (A–Z)</option>
          </select>
        </div>
      </div>

      {/* Media Grid */}
      {paginated.length === 0 ? (
        <div className="admin-card">
          <EmptyState
            icon={<ImageIcon className="w-6 h-6 text-[var(--a-pink)]" aria-hidden="true" />}
            title="No media files found"
            description="Upload an image or PDF above to add it to your library."
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {paginated.map((item) => (
            <div key={item.id} className="admin-card overflow-hidden flex flex-col">
              <div className="aspect-video bg-[var(--a-bg)] flex items-center justify-center overflow-hidden border-b border-[var(--a-border)]">
                {item.mime_type.startsWith('image/') ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.public_url}
                    alt={item.alt_text}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <FileText className="w-10 h-10 text-[var(--a-muted)]" aria-hidden="true" />
                )}
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <p className="text-[14px] font-semibold text-[var(--a-ink)] truncate">
                    {item.filename}
                  </p>
                  <p className="text-[12px] text-[var(--a-muted)] truncate">{item.alt_text}</p>
                  <p className="text-[11px] font-mono text-[var(--a-muted)]">
                    {(item.file_size / 1024).toFixed(0)} KB
                  </p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[var(--a-border)]">
                  <a
                    href={item.public_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[13px] font-semibold text-[var(--a-primary)] hover:underline"
                  >
                    Open URL
                  </a>
                  {userRole === 'super_admin' && (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="p-1.5 rounded-[8px] text-[var(--a-danger-text)] hover:bg-[var(--a-danger-soft)]"
                      aria-label={`Delete ${item.filename}`}
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-[13px] text-[var(--a-muted)]">
          <span>
            Page {page} of {totalPages} ({filtered.length} files)
          </span>
          <div className="flex gap-2">
            <AdminButton
              variant="secondary"
              disabled={page === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="h-9 px-3 text-[13px]"
            >
              Previous
            </AdminButton>
            <AdminButton
              variant="secondary"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="h-9 px-3 text-[13px]"
            >
              Next
            </AdminButton>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.filename}"?`}
        description={`This will permanently remove "${deleteTarget?.filename}" from Supabase Storage and the media table.`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <AdminToast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
