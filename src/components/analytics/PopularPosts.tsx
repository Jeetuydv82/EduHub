import Link from "next/link";
import { Eye } from "lucide-react";
import type { PostCardData } from "@/types";

export function PopularPosts({ posts }: { posts: PostCardData[] }) {
  return (
    <div className="space-y-3">
      {posts.map((post, index) => (
        <Link
          key={post.id}
          href={`/blog/${post.slug}`}
          className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors group"
        >
          <span className="text-lg font-display font-bold text-muted-foreground/40 w-6">{index + 1}</span>
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-ui font-medium truncate group-hover:text-primary transition-colors">{post.title}</h4>
            <p className="text-xs text-muted-foreground">{post.category.name}</p>
          </div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Eye className="h-3 w-3" />{post.viewCount}
          </div>
        </Link>
      ))}
    </div>
  );
}
