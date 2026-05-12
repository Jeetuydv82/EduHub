import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PostGrid } from "@/components/blog/PostGrid";
import type { PostCardData } from "@/types";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return null;

  const recentViews = await prisma.postView.findMany({
    where: { userId: session.user.id },
    select: { post: { select: { id: true, title: true } } },
    orderBy: { createdAt: "desc" },
    take: 5,
    distinct: ["postId"],
  });

  let recommended: PostCardData[] = [];
  if (recentViews.length > 0) {
    const viewedIds = recentViews.map(v => v.post.id);
    recommended = await prisma.post.findMany({
      where: { status: "PUBLISHED", id: { notIn: viewedIds } },
      select: { id: true, title: true, slug: true, excerpt: true, coverImage: true, readingTime: true, viewCount: true, publishedAt: true, featured: true, category: { select: { name: true, slug: true, color: true } } },
      orderBy: { viewCount: "desc" },
      take: 6,
    }) as PostCardData[];
  } else {
    recommended = await prisma.post.findMany({
      where: { status: "PUBLISHED" },
      select: { id: true, title: true, slug: true, excerpt: true, coverImage: true, readingTime: true, viewCount: true, publishedAt: true, featured: true, category: { select: { name: true, slug: true, color: true } } },
      orderBy: { viewCount: "desc" },
      take: 6,
    }) as PostCardData[];
  }

  return (
    <div className="py-12 container-wide">
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold">Welcome back, {session.user.name || "there"}!</h1>
        <p className="text-muted-foreground font-ui mt-1">Here are some articles recommended for you.</p>
      </div>

      {recentViews.length > 0 && (
        <div className="mb-10">
          <h2 className="text-lg font-display font-semibold mb-4">Recently Viewed</h2>
          <div className="space-y-2">
            {recentViews.map((v) => (
              <a key={v.post.id} href={`/blog/${v.post.id}`} className="block px-4 py-2 rounded-lg hover:bg-muted transition-colors text-sm font-ui">
                {v.post.title}
              </a>
            ))}
          </div>
        </div>
      )}

      <h2 className="text-lg font-display font-semibold mb-4">Recommended for You</h2>
      <PostGrid posts={recommended} />
    </div>
  );
}
