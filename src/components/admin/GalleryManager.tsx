'use client';

import React, { useState, useMemo } from 'react';
import { Plus, Trash2, Edit, Images } from 'lucide-react';
import { GalleryAlbum, GalleryImage, Role } from '@/types';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { AdminButton } from '@/components/admin/AdminButton';
import { DataTable, DataTableColumn, DataTableAction } from '@/components/admin/DataTable';
import { StatusBadge } from '@/components/admin/StatusBadge';
import { AdminDrawer, ConfirmDialog } from '@/components/admin/AdminDrawer';
import { AdminToast, ToastMessage } from '@/components/admin/AdminToast';
import {
  AdminField,
  AdminFormSection,
  ADMIN_INPUT_CLASS,
  ADMIN_TEXTAREA_CLASS,
  ADMIN_SELECT_CLASS,
} from '@/components/admin/AdminField';
import { MediaPicker } from '@/components/admin/MediaPicker';
import {
  saveGalleryAlbumAction,
  deleteGalleryAlbumAction,
  saveGalleryImageAction,
  deleteGalleryImageAction,
} from '@/lib/actions/admin';
import { scrollToFirstAdminError } from '@/lib/validation/admin-errors';

const PAGE_SIZE = 10;

const EMPTY_ALBUM: Partial<GalleryAlbum> = {
  title: '',
  slug: '',
  description: '',
  cover_image_url: '',
  cover_image_alt: 'Open Heavens gallery album cover',
  event_date: '',
  status: 'published',
  display_order: 1,
  images: [],
};

export function GalleryManager({
  initialAlbums,
  userRole,
}: {
  initialAlbums: GalleryAlbum[];
  userRole: Role;
}) {
  const [albums, setAlbums] = useState<GalleryAlbum[]>(initialAlbums);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [current, setCurrent] = useState<Partial<GalleryAlbum>>(EMPTY_ALBUM);
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<GalleryAlbum | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Add image to existing album state
  const [newImgUrl, setNewImgUrl] = useState('');
  const [newImgAlt, setNewImgAlt] = useState('');
  const [newImgCaption, setNewImgCaption] = useState('');
  const [addingImage, setAddingImage] = useState(false);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return albums.filter((a) => {
      const matchesSearch =
        a.title.toLowerCase().includes(q) || a.description.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'all' || a.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [albums, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function updateField<K extends keyof GalleryAlbum>(key: K, value: GalleryAlbum[K]) {
    setCurrent((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => {
      if (!prev[key as string]) return prev;
      const next = { ...prev };
      delete next[key as string];
      return next;
    });
    setIsDirty(true);
  }

  function openCreate() {
    setCurrent({ ...EMPTY_ALBUM, display_order: albums.length + 1 });
    setNewImgUrl('');
    setNewImgAlt('');
    setNewImgCaption('');
    setFieldErrors({});
    setIsDirty(false);
    setDrawerOpen(true);
  }

  function openEdit(album: GalleryAlbum) {
    setCurrent({ ...album });
    setNewImgUrl('');
    setNewImgAlt('');
    setNewImgCaption('');
    setFieldErrors({});
    setIsDirty(false);
    setDrawerOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    setSaving(true);
    try {
      const res = await saveGalleryAlbumAction({
        id: current.id,
        title: current.title?.trim() || '',
        slug: current.slug?.trim() || '',
        description: current.description || '',
        cover_image_url: current.cover_image_url || '',
        cover_image_alt: current.cover_image_alt?.trim() || '',
        event_date: current.event_date || '',
        status: (current.status as 'draft' | 'published') || 'published',
        display_order: Number(current.display_order) || 0,
      });

      if (!res.success) {
        if (res.fieldErrors) {
          setFieldErrors(res.fieldErrors);
          scrollToFirstAdminError();
        }
        setToast({
          id: Date.now().toString(),
          type: 'error',
          message: res.error || 'Failed to save album.',
        });
        return;
      }

      const generatedSlug =
        current.slug?.trim() ||
        (current.title || '')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');

      if (current.id) {
        setAlbums(
          albums.map((a) =>
            a.id === current.id ? ({ ...a, ...current, slug: generatedSlug } as GalleryAlbum) : a
          )
        );
      } else {
        setAlbums([
          ...albums,
          {
            ...(current as GalleryAlbum),
            id: `temp-${Date.now()}`,
            slug: generatedSlug,
          },
        ]);
      }

      setIsDirty(false);
      setDrawerOpen(false);
      setToast({
        id: Date.now().toString(),
        type: 'success',
        message: `"${current.title}" saved.`,
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleAddImage() {
    if (!current.id) return;
    if (!newImgUrl.trim() || !newImgAlt.trim()) {
      setToast({
        id: Date.now().toString(),
        type: 'error',
        message: 'Please select an image and provide alt text.',
      });
      return;
    }

    setAddingImage(true);
    try {
      const order = (current.images?.length || 0) + 1;
      const res = await saveGalleryImageAction({
        album_id: current.id,
        image_url: newImgUrl.trim(),
        alt_text: newImgAlt.trim(),
        caption: newImgCaption.trim(),
        display_order: order,
      });

      if (!res.success) {
        setToast({
          id: Date.now().toString(),
          type: 'error',
          message: res.error || 'Failed to add image.',
        });
        return;
      }

      const added: GalleryImage = (res.image as GalleryImage) || {
        id: `img-${Date.now()}`,
        album_id: current.id,
        image_url: newImgUrl.trim(),
        alt_text: newImgAlt.trim(),
        caption: newImgCaption.trim(),
        display_order: order,
      };

      const updatedImages = [...(current.images || []), added];
      setCurrent((prev) => ({ ...prev, images: updatedImages }));
      setAlbums(
        albums.map((a) => (a.id === current.id ? { ...a, images: updatedImages } : a))
      );
      setNewImgUrl('');
      setNewImgAlt('');
      setNewImgCaption('');
      setToast({ id: Date.now().toString(), type: 'success', message: 'Photo added to album.' });
    } finally {
      setAddingImage(false);
    }
  }

  async function handleRemoveImage(imgId: string) {
    const res = await deleteGalleryImageAction(imgId);
    if (!res.success) {
      setToast({
        id: Date.now().toString(),
        type: 'error',
        message: res.error || 'Failed to remove photo.',
      });
      return;
    }
    const updatedImages = (current.images || []).filter((img) => img.id !== imgId);
    setCurrent((prev) => ({ ...prev, images: updatedImages }));
    if (current.id) {
      setAlbums(
        albums.map((a) => (a.id === current.id ? { ...a, images: updatedImages } : a))
      );
    }
    setToast({ id: Date.now().toString(), type: 'success', message: 'Photo removed.' });
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteGalleryAlbumAction(deleteTarget.id);
      if (!res.success) {
        setToast({
          id: Date.now().toString(),
          type: 'error',
          message: res.error || 'Failed to delete album.',
        });
        return;
      }
      setAlbums(albums.filter((a) => a.id !== deleteTarget.id));
      setDeleteTarget(null);
      setToast({
        id: Date.now().toString(),
        type: 'success',
        message: `"${deleteTarget.title}" deleted.`,
      });
    } finally {
      setDeleting(false);
    }
  }

  const columns: DataTableColumn<GalleryAlbum>[] = [
    {
      key: 'title',
      header: 'Album',
      render: (row) => (
        <div>
          <p className="font-semibold text-[var(--a-ink)]">{row.title}</p>
          <p className="text-xs text-[var(--a-muted)] line-clamp-1">{row.description}</p>
        </div>
      ),
    },
    {
      key: 'images',
      header: 'Photos',
      render: (row) => (
        <span className="font-mono text-xs text-[var(--a-muted)]">
          {row.images?.length || 0} photos
        </span>
      ),
    },
    {
      key: 'event_date',
      header: 'Date',
      render: (row) => (
        <span className="font-mono text-xs text-[var(--a-muted)]">
          {row.event_date || '—'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
  ];

  const actions: DataTableAction<GalleryAlbum>[] = [
    {
      label: 'Edit',
      icon: <Edit className="w-4 h-4" aria-hidden="true" />,
      onClick: openEdit,
    },
    {
      label: 'Delete',
      icon: <Trash2 className="w-4 h-4" aria-hidden="true" />,
      destructive: true,
      hidden: () => userRole !== 'super_admin',
      onClick: (row) => setDeleteTarget(row),
    },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Gallery"
        description="Manage photo albums and images displayed on the public Gallery page. Alt text is required on every photograph."
        action={
          <AdminButton
            variant="primary"
            onClick={openCreate}
            icon={<Plus className="w-4 h-4" aria-hidden="true" />}
          >
            New album
          </AdminButton>
        }
      />

      <DataTable
        rows={paginated}
        columns={columns}
        actions={actions}
        searchValue={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search albums..."
        filterChips={[
          { value: 'all', label: 'All' },
          { value: 'published', label: 'Published' },
          { value: 'draft', label: 'Draft' },
        ]}
        activeFilter={statusFilter}
        onFilterChange={(val) => {
          setStatusFilter(val as 'all' | 'published' | 'draft');
          setPage(1);
        }}
        page={page}
        totalPages={totalPages}
        totalCount={filtered.length}
        onPageChange={setPage}
        emptyIcon={<Images className="w-6 h-6" aria-hidden="true" />}
        emptyTitle="No gallery albums found"
        emptyDescription="Create an album to share photographs from services and community events."
      />

      <AdminDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={current.id ? 'Edit Gallery Album' : 'New Gallery Album'}
        isDirty={isDirty}
      >
        <form onSubmit={handleSave} noValidate className="space-y-6">
          <AdminFormSection title="Album Details">
            <AdminField label="Album Title" required error={fieldErrors.title}>
              <input
                type="text"
                value={current.title || ''}
                onChange={(e) => updateField('title', e.target.value)}
                className={ADMIN_INPUT_CLASS}
                placeholder="e.g. Sunday Worship & Fellowship"
              />
            </AdminField>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <AdminField label="Event Date" error={fieldErrors.event_date}>
                <input
                  type="date"
                  value={current.event_date || ''}
                  onChange={(e) => updateField('event_date', e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                />
              </AdminField>

              <AdminField label="Status" required error={fieldErrors.status}>
                <select
                  value={current.status || 'published'}
                  onChange={(e) => updateField('status', e.target.value as 'draft' | 'published')}
                  className={ADMIN_SELECT_CLASS}
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </AdminField>
            </div>

            <AdminField label="Description" error={fieldErrors.description}>
              <textarea
                rows={3}
                value={current.description || ''}
                onChange={(e) => updateField('description', e.target.value)}
                className={ADMIN_TEXTAREA_CLASS}
                placeholder="Brief summary of this photo album"
              />
            </AdminField>
          </AdminFormSection>

          <AdminFormSection title="Cover Image">
            <MediaPicker
              label="Cover Image"
              value={current.cover_image_url || ''}
              altValue={current.cover_image_alt || ''}
              onChange={(url, alt) => {
                updateField('cover_image_url', url);
                if (alt) updateField('cover_image_alt', alt);
              }}
            />
            <AdminField
              label="Cover Image Alt Text"
              required={current.status === 'published' || Boolean(current.cover_image_url)}
              error={fieldErrors.cover_image_alt}
            >
              <input
                type="text"
                value={current.cover_image_alt || ''}
                onChange={(e) => updateField('cover_image_alt', e.target.value)}
                className={ADMIN_INPUT_CLASS}
                placeholder="Describe the cover photograph for screen readers"
              />
            </AdminField>
          </AdminFormSection>

          <div className="flex justify-end gap-3 pt-2">
            <AdminButton type="button" variant="secondary" onClick={() => setDrawerOpen(false)}>
              Cancel
            </AdminButton>
            <AdminButton type="submit" variant="primary" loading={saving}>
              Save album
            </AdminButton>
          </div>
        </form>

        {/* Manage Photos inside an existing album */}
        {current.id && (
          <div className="mt-8 pt-6 border-t border-[var(--a-border)] space-y-5">
            <h3 className="text-sm font-bold text-[var(--a-ink)]">
              Album Photographs ({current.images?.length || 0})
            </h3>

            {(current.images || []).length > 0 && (
              <div className="space-y-2.5">
                {(current.images || []).map((img) => (
                  <div
                    key={img.id}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-[8px] border border-[var(--a-border)] bg-[var(--a-bg)]"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[var(--a-ink)] truncate">
                        {img.alt_text}
                      </p>
                      {img.caption && (
                        <p className="text-[11px] text-[var(--a-muted)] truncate">{img.caption}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(img.id)}
                      className="p-1.5 rounded text-[var(--a-danger-text)] hover:bg-[var(--a-danger-soft)] shrink-0"
                      aria-label="Remove photo"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="p-4 rounded-[10px] border border-[var(--a-border)] bg-[var(--a-bg)] space-y-4">
              <p className="text-xs font-semibold text-[var(--a-ink)]">Add Photograph to Album</p>
              <MediaPicker
                label="Select or Upload Photo"
                value={newImgUrl}
                altValue={newImgAlt}
                onChange={(url, alt) => {
                  setNewImgUrl(url);
                  if (alt) setNewImgAlt(alt);
                }}
              />
              <AdminField label="Photo Alt Text" required>
                <input
                  type="text"
                  value={newImgAlt}
                  onChange={(e) => setNewImgAlt(e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                  placeholder="Describe the photograph for accessibility"
                />
              </AdminField>
              <AdminField label="Caption (optional)">
                <input
                  type="text"
                  value={newImgCaption}
                  onChange={(e) => setNewImgCaption(e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                  placeholder="Optional caption shown below photo"
                />
              </AdminField>
              <AdminButton
                type="button"
                variant="secondary"
                loading={addingImage}
                onClick={handleAddImage}
                icon={<Plus className="w-4 h-4" aria-hidden="true" />}
              >
                Add photo to album
              </AdminButton>
            </div>
          </div>
        )}
      </AdminDrawer>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete gallery album?"
        description={`This will permanently remove "${deleteTarget?.title}" and its album photographs.`}
        confirmLabel="Delete album"
        loading={deleting}
      />

      <AdminToast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
