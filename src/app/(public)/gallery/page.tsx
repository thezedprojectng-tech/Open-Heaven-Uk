import { Metadata } from 'next';
import { PageShell } from '@/components/global/PageShell';
import { EmptyState } from '@/components/global/EmptyState';
import { SafeImage } from '@/components/ui/SafeImage';
import { getGalleryAlbums } from '@/lib/data/db';

export const metadata: Metadata = {
  title: 'Gallery',
  description:
    'Photographs and albums from Sunday worship, community outreach, and church life at Open Heavens Christian Centre in Edgware.',
};

export default async function GalleryPage() {
  const albums = await getGalleryAlbums();

  return (
    <PageShell
      title="Church Gallery"
      description="Moments from Sunday worship, fellowship, and community outreach across Edgware."
      breadcrumbs={[{ label: 'Gallery' }]}
    >
      {albums.length === 0 ? (
        <EmptyState
          title="No photo albums published yet"
          description="Check back soon for photographs from recent services and community gatherings."
        />
      ) : (
        <div className="space-y-14">
          {albums.map((album) => {
            const images = album.images && album.images.length > 0
              ? album.images
              : album.cover_image_url
              ? [
                  {
                    id: `${album.id}-cover`,
                    album_id: album.id,
                    image_url: album.cover_image_url,
                    alt_text: album.cover_image_alt,
                    caption: album.title,
                    display_order: 0,
                  },
                ]
              : [];

            return (
              <section key={album.id} className="space-y-6 pb-10 border-b border-line last:border-b-0">
                <div className="space-y-2 max-w-3xl">
                  {album.event_date && (
                    <span className="font-mono-meta text-xs text-accent font-semibold block">
                      {new Date(album.event_date).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </span>
                  )}
                  <h2 className="font-display font-bold text-2xl sm:text-3xl text-ink tracking-tight">
                    {album.title}
                  </h2>
                  {album.description && (
                    <p className="font-body text-sm sm:text-base text-muted leading-relaxed">
                      {album.description}
                    </p>
                  )}
                </div>

                {images.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {images.map((img) => (
                      <figure
                        key={img.id}
                        className="rounded-2xl border border-line bg-surface/60 overflow-hidden flex flex-col"
                      >
                        <div className="relative aspect-[4/3] w-full bg-surface">
                          <SafeImage
                            src={img.image_url}
                            alt={img.alt_text}
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            className="object-cover"
                          />
                        </div>
                        {img.caption && (
                          <figcaption className="p-4 text-xs sm:text-sm text-muted font-body">
                            {img.caption}
                          </figcaption>
                        )}
                      </figure>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted">No photographs in this album yet.</p>
                )}
              </section>
            );
          })}
        </div>
      )}
    </PageShell>
  );
}
