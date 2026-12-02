'use client';

import React, { useState, useMemo } from 'react';
import { Plus, Trash2, Edit, BookOpen } from 'lucide-react';
import { BlogPost, Role } from '@/types';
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
import { TiptapEditor } from '@/components/admin/TiptapEditor';
import { saveBlogPostAction, deleteBlogPostAction } from '@/lib/actions/admin';
import { scrollToFirstAdminError } from '@/lib/validation/admin-errors';

const PAGE_SIZE = 10;

const EMPTY_POST: Partial<BlogPost> = {
  title: '',
  slug: '',
  excerpt: '',
  content: '<p></p>',
  cover_image_url: '',
  cover_image_alt: 'Blog article cover image',
  author_name: 'Pastoral Team',
  published_at: new Date().toISOString().split('T')[0],
  status: 'draft',
};

export function BlogManager({
  initialPosts,
  userRole,
}: {
  initialPosts: BlogPost[];
  userRole: Role;
}) {
  const [posts, setPosts] = useState<BlogPost[]>(initialPosts);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [current, setCurrent] = useState<Partial<BlogPost>>(EMPTY_POST);
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<BlogPost | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return posts.filter((p) => {
      const matchesSearch =
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.author_name.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [posts, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function updateField<K extends keyof BlogPost>(key: K, value: BlogPost[K]) {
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
    setCurrent({
      ...EMPTY_POST,
      published_at: new Date().toISOString().split('T')[0],
    });
    setFieldErrors({});
    setIsDirty(false);
    setDrawerOpen(true);
  }

  function openEdit(post: BlogPost) {
    setCurrent({ ...post });
    setFieldErrors({});
    setIsDirty(false);
    setDrawerOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setFieldErrors({});
    setSaving(true);
    try {
      const res = await saveBlogPostAction({
        id: current.id,
        title: current.title?.trim() || '',
        slug: current.slug?.trim() || '',
        excerpt: current.excerpt?.trim() || '',
        content: current.content || '',
        cover_image_url: current.cover_image_url || '',
        cover_image_alt: current.cover_image_alt?.trim() || '',
        author_name: current.author_name?.trim() || 'Pastoral Team',
        published_at: current.published_at || new Date().toISOString().split('T')[0],
        status: (current.status as 'draft' | 'published') || 'draft',
      });

      if (!res.success) {
        if (res.fieldErrors) {
          setFieldErrors(res.fieldErrors);
          scrollToFirstAdminError();
        }
        setToast({
          id: Date.now().toString(),
          type: 'error',
          message: res.error || 'Failed to save blog post.',
        });
        return;
      }

      const generatedSlug =
        current.slug?.trim() ||
        (current.title || '')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');

      const savedContent = res.content || current.content || '';

      if (current.id) {
        setPosts(
          posts.map((p) =>
            p.id === current.id
              ? ({ ...p, ...current, slug: generatedSlug, content: savedContent } as BlogPost)
              : p
          )
        );
      } else {
        setPosts([
          {
            ...(current as BlogPost),
            id: `temp-${Date.now()}`,
            slug: generatedSlug,
            content: savedContent,
          },
          ...posts,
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

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteBlogPostAction(deleteTarget.id);
      if (!res.success) {
        setToast({
          id: Date.now().toString(),
          type: 'error',
          message: res.error || 'Failed to delete blog post.',
        });
        return;
      }
      setPosts(posts.filter((p) => p.id !== deleteTarget.id));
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

  const columns: DataTableColumn<BlogPost>[] = [
    {
      key: 'title',
      header: 'Article',
      render: (row) => (
        <div>
          <p className="font-semibold text-[var(--a-ink)]">{row.title}</p>
          <p className="text-xs text-[var(--a-muted)] line-clamp-1">{row.excerpt}</p>
        </div>
      ),
    },
    {
      key: 'author_name',
      header: 'Author',
      render: (row) => <span className="text-xs text-[var(--a-muted)]">{row.author_name}</span>,
    },
    {
      key: 'published_at',
      header: 'Date',
      render: (row) => (
        <span className="font-mono text-xs text-[var(--a-muted)]">{row.published_at}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
  ];

  const actions: DataTableAction<BlogPost>[] = [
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
        title="Blog"
        description="Write and publish pastoral reflections, Scripture articles, and church updates. HTML is sanitised on save."
        action={
          <AdminButton
            variant="primary"
            onClick={openCreate}
            icon={<Plus className="w-4 h-4" aria-hidden="true" />}
          >
            New post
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
        searchPlaceholder="Search articles..."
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
        emptyIcon={<BookOpen className="w-6 h-6" aria-hidden="true" />}
        emptyTitle="No blog posts yet"
        emptyDescription="Create an article to share pastoral reflections and news with the congregation."
      />

      <AdminDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={current.id ? 'Edit Blog Post' : 'New Blog Post'}
        isDirty={isDirty}
      >
        <form onSubmit={handleSave} noValidate className="space-y-6">
          <AdminFormSection title="Article Details">
            <AdminField label="Title" required error={fieldErrors.title}>
              <input
                type="text"
                value={current.title || ''}
                onChange={(e) => updateField('title', e.target.value)}
                className={ADMIN_INPUT_CLASS}
                placeholder="e.g. Walking Steadily in Everyday Faith"
              />
            </AdminField>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <AdminField label="Author Name" required error={fieldErrors.author_name}>
                <input
                  type="text"
                  value={current.author_name || ''}
                  onChange={(e) => updateField('author_name', e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                />
              </AdminField>

              <AdminField label="Published Date" required error={fieldErrors.published_at}>
                <input
                  type="date"
                  value={current.published_at || ''}
                  onChange={(e) => updateField('published_at', e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                />
              </AdminField>
            </div>

            <AdminField label="Status" required error={fieldErrors.status}>
              <select
                value={current.status || 'draft'}
                onChange={(e) => updateField('status', e.target.value as 'draft' | 'published')}
                className={ADMIN_SELECT_CLASS}
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </AdminField>

            <AdminField label="Excerpt" required error={fieldErrors.excerpt}>
              <textarea
                rows={3}
                value={current.excerpt || ''}
                onChange={(e) => updateField('excerpt', e.target.value)}
                className={ADMIN_TEXTAREA_CLASS}
                placeholder="Short summary shown on the blog index"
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
                placeholder="Describe the cover image for accessibility"
              />
            </AdminField>
          </AdminFormSection>

          <AdminFormSection title="Article Content">
            <AdminField label="Body" required error={fieldErrors.content}>
              <TiptapEditor
                value={current.content || '<p></p>'}
                onChange={(html) => updateField('content', html)}
              />
            </AdminField>
          </AdminFormSection>

          <div className="flex justify-end gap-3 pt-2">
            <AdminButton type="button" variant="secondary" onClick={() => setDrawerOpen(false)}>
              Cancel
            </AdminButton>
            <AdminButton type="submit" variant="primary" loading={saving}>
              Save post
            </AdminButton>
          </div>
        </form>
      </AdminDrawer>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete blog post?"
        description={`This will permanently remove "${deleteTarget?.title}".`}
        confirmLabel="Delete post"
        loading={deleting}
      />

      <AdminToast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
