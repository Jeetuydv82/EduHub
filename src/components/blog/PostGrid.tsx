import { PostCard } from "@/components/blog/PostCard";
import type { PostCardData } from "@/types";

interface PostGridProps {
  posts: PostCardData[];
  columns?: 2 | 3;
}

export function PostGrid({ posts, columns = 3 }: PostGridProps) {
  if (posts.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground font-ui">No posts found.</p>
      </div>
    );
  }

  return (
    <div className={`grid gap-6 animate-stagger ${columns === 2 ? "md:grid-cols-2" : "md:grid-cols-2 lg:grid-cols-3"}`}>
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}
