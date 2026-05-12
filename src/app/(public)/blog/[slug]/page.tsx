import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PostHero } from "@/components/blog/PostHero";
import { PostBody } from "@/components/blog/PostBody";
import { PostActions } from "@/components/blog/PostActions";
import { AdSlot } from "@/components/shared/AdSlot";
import type { Metadata } from "next";

interface PostPageProps {
  params: { slug: string };
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const post = await prisma.post.findUnique({
    where: { slug: params.slug, status: "PUBLISHED" },
    select: { title: true, excerpt: true, coverImage: true },
  });
  if (!post) return { title: "Not Found" };
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      images: post.coverImage ? [{ url: post.coverImage }] : undefined,
    },
  };
}

export default async function PostPage({ params }: PostPageProps) {
  const session = await getServerSession(authOptions);

  const post = await prisma.post.findUnique({
    where: { slug: params.slug, status: "PUBLISHED" },
    select: {
      id: true, title: true, slug: true, excerpt: true, content: true,
      coverImage: true, readingTime: true, viewCount: true, publishedAt: true,
      category: { select: { name: true, slug: true, color: true } },
      tags: { select: { tag: { select: { name: true, slug: true } } } },
    },
  });

  if (!post) notFound();

  const isAuthorized = !!session?.user;
  const displayContent = isAuthorized ? post.content : null;
  const showGate = !isAuthorized;

  let isFavorited = false;
  let isPinned = false;
  if (session?.user) {
    const [fav, pin] = await Promise.all([
      prisma.favorite.findUnique({ where: { userId_postId: { userId: session.user.id, postId: post.id } } }),
      prisma.pin.findUnique({ where: { userId_postId: { userId: session.user.id, postId: post.id } } }),
    ]);
    isFavorited = !!fav;
    isPinned = !!pin;
  }

  return (
    <article className="py-12">
      <PostHero
        title={post.title}
        excerpt={post.excerpt}
        coverImage={post.coverImage}
        category={post.category}
        readingTime={post.readingTime}
        viewCount={post.viewCount}
        publishedAt={post.publishedAt}
      />

      <div className="container-narrow mb-6">
        <div className="flex items-center justify-between">
          <div className="flex flex-wrap gap-2">
            {post.tags.map(({ tag }) => (
              <span key={tag.slug} className="text-xs font-ui text-tag-fg bg-tag-bg px-2 py-1 rounded-full">#{tag.name}</span>
            ))}
          </div>
          <PostActions postId={post.id} initialFavorited={isFavorited} initialPinned={isPinned} isAuthenticated={isAuthorized} />
        </div>
      </div>

      {showGate && <AdSlot slot="post-above-gate" className="container-narrow mb-6" />}

      <PostBody content={displayContent} showGate={showGate} excerpt={post.excerpt} />

      {isAuthorized && <AdSlot slot="post-below-content" className="container-narrow mt-10" />}

      <ViewTracker postId={post.id} />
    </article>
  );
}

function ViewTracker({ postId }: { postId: string }) {
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `fetch("/api/analytics/view", { method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({ postId: "${postId}" }) }).catch(() => {});`,
      }}
    />
  );
}
