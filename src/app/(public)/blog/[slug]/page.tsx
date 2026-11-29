import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PageShell } from '@/components/global/PageShell';
import { SafeImage } from '@/components/ui/SafeImage';
import { getBlogPostBySlug, getBlogPosts } from '@/lib/data/db';
import { sanitizeRichHtml } from '@/lib/sanitize';
import { ArrowLeft } from 'lucide-react';

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const posts = await getBlogPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) return { title: 'Article Not Found' };

  return {
    title: post.title,
    description: post.excerpt,
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const safeHtml = sanitizeRichHtml(post.content);

  return (
    <PageShell
      title={post.title}
      description={post.excerpt}
      breadcrumbs={[{ label: 'Blog', href: '/blog' }, { label: post.title }]}
    >
      <article className="max-w-3xl space-y-8">
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-muted">
          <time dateTime={post.published_at}>
            {new Date(post.published_at).toLocaleDateString('en-GB', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </time>
          {post.author_name && (
            <>
              <span>·</span>
              <span>By {post.author_name}</span>
            </>
          )}
        </div>

        {post.cover_image_url && (
          <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden border border-line bg-surface">
            <SafeImage
              src={post.cover_image_url}
              alt={post.cover_image_alt || post.title}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 800px"
              className="object-cover"
            />
          </div>
        )}

        <div
          className="prose prose-neutral max-w-none font-body text-base text-ink leading-relaxed space-y-4"
          dangerouslySetInnerHTML={{ __html: safeHtml }}
        />

        <div className="pt-8 border-t border-line">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-sm font-semibold text-ink hover:text-accent transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to all articles</span>
          </Link>
        </div>
      </article>
    </PageShell>
  );
}
