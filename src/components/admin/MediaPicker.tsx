'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import { Image as ImageIcon, Upload, X, Check, Search } from 'lucide-react';
import { AdminButton } from '@/components/admin/AdminButton';
import { ADMIN_INPUT_CLASS } from '@/components/admin/AdminField';
import { listMediaAction, uploadMediaAction, MediaRecord } from '@/lib/actions/media';

interface MediaPickerProps {
  value?: string;
  altValue?: string;
  altError?: string;
  onSelect?: (selection: { url: string; alt: string }) => void;
  onChange?: (url: string, alt: string) => void;
  label?: string;
}

export function MediaPicker({
  value,
  altValue,
  altError,
  onSelect,
  onChange,
  label = 'Image',
}: MediaPickerProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'library' | 'upload'>('library');
  const [items, setItems] = useState<MediaRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [altText, setAltText] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const emitChange = (url: string, alt: string) => {
    onSelect?.({ url, alt });
    onChange?.(url, alt);
  };

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    setErrorMsg(null);
    listMediaAction()
      .then((res) => {
        if (res.success) {
          setItems(res.items.filter((i) => i.mime_type.startsWith('image/')));
        } else {
          setErrorMsg(res.error || 'Could not load Media Library.');
        }
      })
      .catch(() => {
        setErrorMsg('Could not load Media Library.');
      })
      .finally(() => setLoading(false));
  }, [open]);

  async function handleUpload() {
    setErrorMsg(null);
    if (!selectedFile) {
      setErrorMsg('Please choose an image file (JPG, PNG, or WebP).');
      return;
    }
    if (altText.trim().length < 3) {
      setErrorMsg('Mandatory alt text (at least 3 characters) is required.');
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', selectedFile);
      fd.append('alt_text', altText.trim());
      const res = await uploadMediaAction(fd);
      if (!res.success || !res.item) {
        setErrorMsg(res.error || 'Upload failed.');
        return;
      }
      setItems((prev) => [res.item!, ...prev]);
      emitChange(res.item.public_url, res.item.alt_text);
      setAltText('');
      setSelectedFile(null);
      setOpen(false);
      router.refresh();
    } finally {
      setUploading(false);
    }
  }

  const filtered = items.filter(
    (item) =>
      item.filename.toLowerCase().includes(search.toLowerCase()) ||
      item.alt_text.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3.5">
        {value ? (
          <div className="w-20 h-14 rounded-[8px] border border-[var(--a-border)] overflow-hidden bg-[var(--a-bg)] shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={value} alt={altValue || label} className="w-full h-full object-cover" />
          </div>
        ) : (
          <div className="w-20 h-14 rounded-[8px] border border-dashed border-[var(--a-border)] flex items-center justify-center bg-[var(--a-bg)] text-[var(--a-muted)] shrink-0">
            <ImageIcon className="w-5 h-5" aria-hidden="true" />
          </div>
        )}

        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <AdminButton
              type="button"
              variant="secondary"
              onClick={() => setOpen(true)}
              icon={<ImageIcon className="w-4 h-4" aria-hidden="true" />}
              className="h-9 px-3 text-[13px]"
            >
              {value ? `Change ${label}` : `Choose / Upload ${label}`}
            </AdminButton>
            {value && (
              <AdminButton
                type="button"
                variant="ghost"
                onClick={() => emitChange('', '')}
                className="h-9 px-2.5 text-[13px] text-[var(--a-danger-text)]"
              >
                Remove
              </AdminButton>
            )}
          </div>
        </div>
      </div>

      {(value || altError) && (
        <div
          data-field-error={altError ? 'true' : undefined}
          className="space-y-1.5"
        >
          <label className="block text-[12px] font-medium text-[var(--a-muted)]">
            Alt Text (for accessibility)
          </label>
          <input
            type="text"
            value={altValue || ''}
            onChange={(e) => emitChange(value || '', e.target.value)}
            placeholder="Describe this image..."
            className={
              altError
                ? `${ADMIN_INPUT_CLASS} border-[var(--a-danger)] ring-2 ring-[var(--a-danger)]/15`
                : ADMIN_INPUT_CLASS
            }
          />
          {altError && (
            <p className="text-[12px] font-medium text-[var(--a-danger-text)]" role="alert">
              {altError}
            </p>
          )}
        </div>
      )}

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="admin-theme fixed inset-0 z-[110] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={`Select ${label}`}
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => e.stopPropagation()}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === 'Escape') {
                setOpen(false);
              }
            }}
          >
            <div
              className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
              onClick={(e) => {
                e.stopPropagation();
                setOpen(false);
              }}
              aria-hidden="true"
            />
            <div className="relative z-10 w-full max-w-3xl max-h-[85vh] rounded-[12px] border border-[var(--a-border)] bg-[var(--a-surface)] shadow-2xl flex flex-col overflow-hidden">
              <div className="px-6 py-4 border-b border-[var(--a-border)] flex items-center justify-between">
                <h3 className="text-[16px] font-bold text-[var(--a-ink)]">Media Library</h3>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close media picker"
                  className="p-1.5 rounded-[8px] text-[var(--a-muted)] hover:bg-[var(--a-bg)] hover:text-[var(--a-ink)]"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <div className="px-6 pt-3 border-b border-[var(--a-border)] flex gap-2">
                <button
                  type="button"
                  onClick={() => setTab('library')}
                  className={`px-3.5 py-2 text-[13px] font-semibold border-b-2 transition-colors ${
                    tab === 'library'
                      ? 'border-[var(--a-primary)] text-[var(--a-primary)]'
                      : 'border-transparent text-[var(--a-muted)] hover:text-[var(--a-ink)]'
                  }`}
                >
                  Choose Existing
                </button>
                <button
                  type="button"
                  onClick={() => setTab('upload')}
                  className={`px-3.5 py-2 text-[13px] font-semibold border-b-2 transition-colors ${
                    tab === 'upload'
                      ? 'border-[var(--a-primary)] text-[var(--a-primary)]'
                      : 'border-transparent text-[var(--a-muted)] hover:text-[var(--a-ink)]'
                  }`}
                >
                  Upload New Image
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                {tab === 'library' ? (
                  <div className="space-y-4">
                    {errorMsg && (
                      <div
                        className="p-3 rounded-[8px] border border-[var(--a-danger)]/30 bg-[var(--a-danger-soft)] text-[var(--a-danger-text)] text-[13px] font-medium"
                        role="alert"
                      >
                        {errorMsg}
                      </div>
                    )}

                    <div className="relative">
                      <Search
                        className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--a-muted)]"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search images by filename or alt text..."
                        className={`${ADMIN_INPUT_CLASS} pl-10`}
                      />
                    </div>

                    {loading ? (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {[1, 2, 3, 4].map((i) => (
                          <div key={i} className="h-32 rounded-[10px] bg-[var(--a-bg)] animate-pulse" />
                        ))}
                      </div>
                    ) : filtered.length === 0 ? (
                      <p className="text-[13px] text-[var(--a-muted)] py-10 text-center">
                        No images found. Switch to &ldquo;Upload New Image&rdquo; to add one.
                      </p>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                        {filtered.map((item) => {
                          const isSelected = value === item.public_url;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                emitChange(item.public_url, item.alt_text);
                                setOpen(false);
                              }}
                              className={`group relative rounded-[10px] border overflow-hidden text-left transition-all ${
                                isSelected
                                  ? 'border-[var(--a-primary)] ring-2 ring-[var(--a-primary)]/30'
                                  : 'border-[var(--a-border)] hover:border-[var(--a-primary)]'
                              }`}
                            >
                              <div className="aspect-video bg-[var(--a-bg)] overflow-hidden">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={item.public_url}
                                  alt={item.alt_text}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="p-2 bg-[var(--a-surface)]">
                                <p className="text-[12px] font-medium text-[var(--a-ink)] truncate">
                                  {item.filename}
                                </p>
                                <p className="text-[11px] text-[var(--a-muted)] truncate">
                                  {item.alt_text}
                                </p>
                              </div>
                              {isSelected && (
                                <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[var(--a-primary)] text-white flex items-center justify-center shadow">
                                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4 max-w-md">
                    {errorMsg && (
                      <div
                        className="p-3 rounded-[8px] border border-[var(--a-danger)]/30 bg-[var(--a-danger-soft)] text-[var(--a-danger-text)] text-[13px] font-medium"
                        role="alert"
                      >
                        {errorMsg}
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <label className="block text-[14px] font-medium text-[var(--a-ink)]">
                        Image File (JPG, PNG, WebP — max 5MB)
                      </label>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                        className="block w-full text-[13px] text-[var(--a-muted)] file:mr-3 file:py-2 file:px-3.5 file:rounded-[8px] file:border file:border-[var(--a-border)] file:bg-[var(--a-bg)] file:text-[13px] file:font-semibold file:text-[var(--a-ink)]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="picker-alt" className="block text-[14px] font-medium text-[var(--a-ink)]">
                        Mandatory Alt Text <span className="text-[var(--a-danger)]">*</span>
                      </label>
                      <input
                        id="picker-alt"
                        value={altText}
                        onChange={(e) => setAltText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            e.stopPropagation();
                            handleUpload();
                          }
                        }}
                        placeholder="Describe the image for screen readers..."
                        className={ADMIN_INPUT_CLASS}
                      />
                    </div>

                    <AdminButton
                      type="button"
                      variant="primary"
                      loading={uploading}
                      onClick={handleUpload}
                      icon={<Upload className="w-4 h-4" aria-hidden="true" />}
                    >
                      Upload &amp; Select
                    </AdminButton>
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
