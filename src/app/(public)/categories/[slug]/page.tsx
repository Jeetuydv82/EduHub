import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PostGrid } from "@/components/blog/PostGrid";
import { Pagination } from "@/components/shared/Pagination";
import { POSTS_PER_PAGE } from "@/lib/constants";
import type { PostCardData } from "@/types";
import type { Metadata } from "next";

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const cat = await prisma.category.findUnique({ where: { slug: params.slug }, select: { name: true, description: true } });
  return { title: cat?.name || "Category", description: cat?.description || "" };
}

export default async function CategoryPage({ params, searchParams }: { params: { slug: string }; searchParams: { page?: string } }) {
  const category = await prisma.category.findUnique({ where: { slug: params.slug }, select: { id: true, name: true, slug: true, description: true, color: true } });
  if (!category) notFound();

  const page = Math.max(1, parseInt(searchParams.page || "1"));
  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where: { status: "PUBLISHED", categoryId: category.id },
      select: { id: true, title: true, slug: true, excerpt: true, coverImage: true, readingTime: true, viewCount: true, publishedAt: true, featured: true, category: { select: { name: true, slug: true, color: true } } },
      orderBy: { publishedAt: "desc" }, skip: (page - 1) * POSTS_PER_PAGE, take: POSTS_PER_PAGE,
    }) as Promise<PostCardData[]>,
    prisma.post.count({ where: { status: "PUBLISHED", categoryId: category.id } }),
  ]);

  return (
    <div className="py-12 container-wide">
      <div className="mb-8">
        <div className="h-12 w-12 rounded-xl flex items-center justify-center mb-4" style={{ backgroundColor: category.color + "15" }}>
          <span className="text-2xl" style={{ color: category.color }}>●</span>
        </div>
        <h1 className="text-3xl font-display font-bold">{category.name}</h1>
        {category.description && <p className="text-muted-foreground mt-1">{category.description}</p>}
        <p className="text-sm text-muted-foreground font-ui mt-2">{total} articles</p>
      </div>
      <PostGrid posts={posts} />
      <Pagination currentPage={page} totalPages={Math.ceil(total / POSTS_PER_PAGE)} basePath={`/categories/${params.slug}`} />
    </div>
  );
}
