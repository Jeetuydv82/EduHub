import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PostGrid } from "@/components/blog/PostGrid";
import { EmptyState } from "@/components/shared/EmptyState";
import { Pin } from "lucide-react";
import type { PostCardData } from "@/types";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Pinned Posts" };

export default async function PinsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return null;

  const pins = await prisma.pin.findMany({
    where: { userId: session.user.id },
    select: {
      post: {
        select: { id: true, title: true, slug: true, excerpt: true, coverImage: true, readingTime: true, viewCount: true, publishedAt: true, featured: true, category: { select: { name: true, slug: true, color: true } } },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const posts = pins.map(p => p.post) as PostCardData[];

  return (
    <div className="py-12 container-wide">
      <h1 className="text-3xl font-display font-bold mb-2">Pinned Posts</h1>
      <p className="text-muted-foreground font-ui mb-8">{posts.length} pinned articles</p>
      {posts.length > 0 ? <PostGrid posts={posts} /> : (
        <EmptyState icon={<Pin className="h-6 w-6 text-muted-foreground" />} title="No pins yet" description="Pin articles for quick access later." />
      )}
    </div>
  );
}
