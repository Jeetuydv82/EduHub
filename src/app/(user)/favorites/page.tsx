import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PostGrid } from "@/components/blog/PostGrid";
import { EmptyState } from "@/components/shared/EmptyState";
import { Heart } from "lucide-react";
import type { PostCardData } from "@/types";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Favorites" };

export default async function FavoritesPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return null;

  const favorites = await prisma.favorite.findMany({
    where: { userId: session.user.id },
    select: {
      post: {
        select: { id: true, title: true, slug: true, excerpt: true, coverImage: true, readingTime: true, viewCount: true, publishedAt: true, featured: true, category: { select: { name: true, slug: true, color: true } } },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const posts = favorites.map(f => f.post) as PostCardData[];

  return (
    <div className="py-12 container-wide">
      <h1 className="text-3xl font-display font-bold mb-2">Favorites</h1>
      <p className="text-muted-foreground font-ui mb-8">{posts.length} saved articles</p>
      {posts.length > 0 ? <PostGrid posts={posts} /> : (
        <EmptyState icon={<Heart className="h-6 w-6 text-muted-foreground" />} title="No favorites yet" description="Start saving articles you love by clicking the heart icon." />
      )}
    </div>
  );
}
