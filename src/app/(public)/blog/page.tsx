import { prisma } from "@/lib/prisma";
import { PostGrid } from "@/components/blog/PostGrid";
import { SearchBar } from "@/components/search/SearchBar";
import { Pagination } from "@/components/shared/Pagination";
import { AdSlot } from "@/components/shared/AdSlot";
import { POSTS_PER_PAGE } from "@/lib/constants";
import type { PostCardData } from "@/types";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Blog",
  description: "Browse all educational articles on EduHub covering technology, education, careers, and more.",
};

interface BlogPageProps {
  searchParams: { page?: string; category?: string; search?: string };
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const page = Math.max(1, parseInt(searchParams.page || "1"));
  const category = searchParams.category;
  const search = searchParams.search;

  const where: Record<string, unknown> = { status: "PUBLISHED" as const };
  if (category) where.category = { slug: category };
  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { excerpt: { contains: search, mode: "insensitive" } },
    ];
  }

  const [posts, total, categories] = await Promise.all([
    prisma.post.findMany({
      where,
      select: {
        id: true, title: true, slug: true, excerpt: true, coverImage: true,
        readingTime: true, viewCount: true, publishedAt: true, featured: true,
        category: { select: { name: true, slug: true, color: true } },
      },
      orderBy: { publishedAt: "desc" },
      skip: (page - 1) * POSTS_PER_PAGE,
      take: POSTS_PER_PAGE,
    }) as Promise<PostCardData[]>,
    prisma.post.count({ where }),
    prisma.category.findMany({
      select: { name: true, slug: true, color: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const totalPages = Math.ceil(total / POSTS_PER_PAGE);

  return (
    <div className="py-12">
      <div className="container-wide">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold">Blog</h1>
            <p className="text-muted-foreground font-ui mt-1">{total} articles published</p>
          </div>
          <SearchBar defaultValue={search || ""} placeholder="Search articles..." />
        </div>

        <div className="flex flex-wrap gap-2 mb-8">
          <a
            href="/blog"
            className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-ui font-medium transition-colors ${!category ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}
          >
            All
          </a>
          {categories.map((cat) => (
            <a
              key={cat.slug}
              href={`/blog?category=${cat.slug}`}
              className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-ui font-medium transition-colors ${category === cat.slug ? "text-white" : "bg-muted text-muted-foreground hover:text-foreground"}`}
              style={category === cat.slug ? { backgroundColor: cat.color } : undefined}
            >
              {cat.name}
            </a>
          ))}
        </div>

        <AdSlot slot="blog-listing-top" className="mb-8" />

        <PostGrid posts={posts} />

        <Pagination currentPage={page} totalPages={totalPages} basePath="/blog" searchParams={searchParams as Record<string, string>} />
      </div>
    </div>
  );
}
