import Link from "next/link";
import Image from "next/image";
import { Clock, Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn, formatDate } from "@/lib/utils";
import type { PostCardData } from "@/types";

interface PostCardProps {
  post: PostCardData;
  className?: string;
}

export function PostCard({ post, className }: PostCardProps) {
  return (
    <article className={cn("group relative flex flex-col card-hover rounded-xl border border-rule bg-card overflow-hidden", className)}>
      {post.coverImage && (
        <Link href={`/blog/${post.slug}`} className="relative aspect-[16/10] overflow-hidden">
          <Image
            src={post.coverImage}
            alt={post.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          {post.featured && (
            <Badge className="absolute top-3 left-3 bg-accent text-accent-foreground">Featured</Badge>
          )}
        </Link>
      )}

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2 mb-3">
          <Badge variant="tag" style={{ backgroundColor: post.category.color + "15", color: post.category.color }}>
            {post.category.name}
          </Badge>
        </div>

        <Link href={`/blog/${post.slug}`}>
          <h3 className="font-display font-bold text-lg leading-snug mb-2 line-clamp-2 group-hover:text-primary transition-colors">
            {post.title}
          </h3>
        </Link>

        <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">
          {post.excerpt}
        </p>

        <div className="flex items-center justify-between text-xs text-muted-foreground font-ui border-t border-rule pt-3">
          <span>{post.publishedAt ? formatDate(post.publishedAt) : "Draft"}</span>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" /> {post.readingTime} min
            </span>
            <span className="flex items-center gap-1">
              <Eye className="h-3 w-3" /> {post.viewCount}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
