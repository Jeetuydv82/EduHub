import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { PostGrid } from "@/components/blog/PostGrid";
import { TrendingPosts } from "@/components/blog/TrendingPosts";
import { SearchBar } from "@/components/search/SearchBar";
import { ArrowRight, BookOpen, Briefcase, GraduationCap, Sparkles } from "lucide-react";
import type { PostCardData } from "@/types";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "EduHub — Your Gateway to Education & Opportunities",
  description: "Discover educational content, study programs, jobs, and opportunities. EduHub is where knowledge meets your future.",
};

export const revalidate = 3600;

async function getFeaturedPosts(): Promise<PostCardData[]> {
  return prisma.post.findMany({
    where: { status: "PUBLISHED", featured: true },
    select: {
      id: true, title: true, slug: true, excerpt: true, coverImage: true,
      readingTime: true, viewCount: true, publishedAt: true, featured: true,
      category: { select: { name: true, slug: true, color: true } },
    },
    orderBy: { publishedAt: "desc" },
    take: 6,
  });
}

async function getTrendingPosts(): Promise<PostCardData[]> {
  return prisma.post.findMany({
    where: { status: "PUBLISHED" },
    select: {
      id: true, title: true, slug: true, excerpt: true, coverImage: true,
      readingTime: true, viewCount: true, publishedAt: true, featured: true,
      category: { select: { name: true, slug: true, color: true } },
    },
    orderBy: { viewCount: "desc" },
    take: 6,
  });
}

async function getCategories() {
  return prisma.category.findMany({
    select: {
      id: true, name: true, slug: true, description: true, color: true, icon: true,
      _count: { select: { posts: { where: { status: "PUBLISHED" } } } },
    },
    orderBy: { name: "asc" },
  });
}

const sectionIcons: Record<string, React.ReactNode> = {
  blog: <BookOpen className="h-5 w-5" />,
  jobs: <Briefcase className="h-5 w-5" />,
  programs: <GraduationCap className="h-5 w-5" />,
  opportunities: <Sparkles className="h-5 w-5" />,
};

export default async function HomePage() {
  const [featured, trending, categories] = await Promise.all([
    getFeaturedPosts(),
    getTrendingPosts(),
    getCategories(),
  ]);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 to-background py-20 sm:py-28">
        <div className="container-wide text-center">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold tracking-tight mb-6 text-balance">
            Where <span className="gradient-text">Knowledge</span> Meets{" "}
            <span className="gradient-text">Opportunity</span>
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-8 font-body leading-relaxed">
            Explore curated educational articles, study programs, career opportunities,
            and resources designed to shape your future.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10">
            <SearchBar />
          </div>
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground font-ui">
            {[
              { label: "Articles", href: "/blog", key: "blog" },
              { label: "Jobs", href: "/jobs", key: "jobs" },
              { label: "Programs", href: "/programs", key: "programs" },
              { label: "Opportunities", href: "/opportunities", key: "opportunities" },
            ].map((item) => (
              <Link key={item.key} href={item.href} className="flex items-center gap-2 hover:text-foreground transition-colors">
                {sectionIcons[item.key]}
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Trending */}
      <TrendingPosts posts={trending} />

      {/* Featured Posts */}
      {featured.length > 0 && (
        <section className="py-16">
          <div className="container-wide">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-display font-bold">Featured Articles</h2>
              <Button variant="ghost" asChild>
                <Link href="/blog" className="text-sm font-ui">
                  View all <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
            </div>
            <PostGrid posts={featured} />
          </div>
        </section>
      )}

      {/* Categories */}
      <section className="py-16 bg-muted/30">
        <div className="container-wide">
          <h2 className="text-2xl font-display font-bold mb-8 text-center">Explore by Category</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/categories/${cat.slug}`}
                className="group p-6 rounded-xl border border-rule bg-card card-hover"
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="h-10 w-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: cat.color + "15" }}>
                    <BookOpen className="h-5 w-5" style={{ color: cat.color }} />
                  </div>
                  <h3 className="font-display font-semibold group-hover:text-primary transition-colors">{cat.name}</h3>
                </div>
                {cat.description && <p className="text-sm text-muted-foreground">{cat.description}</p>}
                <p className="text-xs text-muted-foreground mt-2 font-ui">{cat._count.posts} articles</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="container-narrow text-center">
          <h2 className="text-3xl font-display font-bold mb-4">Ready to start learning?</h2>
          <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
            Create your free account to unlock full articles, save favorites, and get personalized recommendations.
          </p>
          <Button variant="accent" size="lg" asChild>
            <Link href="/register">Create Free Account</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
