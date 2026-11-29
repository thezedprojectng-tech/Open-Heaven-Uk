import React from 'react';
import { getAdminBlogPosts, getCurrentAdminContext } from '@/lib/data/admin-db';
import { BlogManager } from '@/components/admin/BlogManager';

export const dynamic = 'force-dynamic';

export default async function AdminBlogPage() {
  const [posts, ctx] = await Promise.all([
    getAdminBlogPosts(),
    getCurrentAdminContext(),
  ]);
  return <BlogManager initialPosts={posts} userRole={ctx.role} />;
}
