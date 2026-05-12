import Link from "next/link";
import { TrendingUp } from "lucide-react";
import type { PostCardData } from "@/types";
import { formatDateShort } from "@/lib/utils";

interface TrendingPostsProps {
  posts: PostCardData[];
}

export function TrendingPosts({ posts }: TrendingPostsProps) {
  if (posts.length === 0) return null;

  return (
    <section className="py-12 border-b border-rule">
      <div className="container-wide">
        <div className="flex items-center gap-2 mb-8">
          <TrendingUp className="h-5 w-5 text-accent" />
          <h2 className="text-sm font-ui font-semibold uppercase tracking-widest text-muted-foreground">Trending on EduHub</h2>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, index) => (
            <Link key={post.id} href={`/blog/${post.slug}`} className="group flex gap-4 items-start">
              <span className="text-3xl font-display font-bold text-muted-foreground/30 group-hover:text-accent transition-colors">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="flex-1 min-w-0">
                <span className="text-xs font-ui text-muted-foreground">{post.category.name}</span>
                <h3 className="font-display font-bold text-base leading-snug mt-1 line-clamp-2 group-hover:text-primary transition-colors">
                  {post.title}
                </h3>
                <span className="text-xs text-muted-foreground font-ui mt-1 block">
                  {post.publishedAt ? formatDateShort(post.publishedAt) : ""} · {post.readingTime} min read
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
