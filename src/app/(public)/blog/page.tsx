import { Metadata } from 'next';
import Link from 'next/link';
import { PageShell } from '@/components/global/PageShell';
import { EmptyState } from '@/components/global/EmptyState';
import { SafeImage } from '@/components/ui/SafeImage';
import { getBlogPosts } from '@/lib/data/db';
import { ArrowRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Blog & Reflections',
  description:
    'Pastoral reflections, biblical articles, and church updates from Open Heavens Christian Centre in Edgware.',
};

export default async function BlogPage() {
  const posts = await getBlogPosts();

  return (
    <PageShell
      title="Blog &amp; Reflections"
      description="Pastoral articles, Scripture reflections, and news from our church family in Edgware."
      breadcrumbs={[{ label: 'Blog' }]}
    >
      {posts.length === 0 ? (
        <EmptyState
          title="No articles published yet"
          description="Check back soon for reflections and updates from our pastoral team."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <article
              key={post.id}
              className="rounded-2xl border border-line bg-surface/60 overflow-hidden flex flex-col justify-between"
            >
              <div>
                <Link href={`/blog/${post.slug}`} className="block relative aspect-[16/10] w-full bg-surface">
                  <SafeImage
                    src={post.cover_image_url || '/church-pew.jpg'}
                    alt={post.cover_image_alt || post.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover"
                  />
                </Link>
                <div className="p-6 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-mono text-muted">
                    <time dateTime={post.published_at}>
                      {new Date(post.published_at).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </time>
                  </div>
                  <h2 className="font-display font-bold text-xl text-ink tracking-tight leading-snug">
                    <Link href={`/blog/${post.slug}`} className="hover:text-accent transition-colors">
                      {post.title}
                    </Link>
                  </h2>
                  <p className="font-body text-sm text-muted leading-relaxed line-clamp-3">
                    {post.excerpt}
                  </p>
                </div>
              </div>

              <div className="px-6 pb-6">
                <Link
                  href={`/blog/${post.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-ink hover:text-accent transition-colors group"
                >
                  <span>Read article</span>
                  <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </PageShell>
  );
}
