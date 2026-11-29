import React from 'react';
import { getAdminGalleryAlbums, getCurrentAdminContext } from '@/lib/data/admin-db';
import { GalleryManager } from '@/components/admin/GalleryManager';

export const dynamic = 'force-dynamic';

export default async function AdminGalleryPage() {
  const [albums, ctx] = await Promise.all([
    getAdminGalleryAlbums(),
    getCurrentAdminContext(),
  ]);
  return <GalleryManager initialAlbums={albums} userRole={ctx.role} />;
}
