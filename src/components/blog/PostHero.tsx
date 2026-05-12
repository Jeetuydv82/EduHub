import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Clock, Eye, Calendar } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface PostHeroProps {
  title: string;
  excerpt: string;
  coverImage: string | null;
  category: { name: string; color: string };
  readingTime: number;
  viewCount: number;
  publishedAt: Date | null;
}

export function PostHero({ title, excerpt, coverImage, category, readingTime, viewCount, publishedAt }: PostHeroProps) {
  return (
    <header className="mb-10">
      <div className="container-narrow">
        <div className="flex items-center gap-3 mb-6">
          <Badge variant="tag" style={{ backgroundColor: category.color + "15", color: category.color }}>
            {category.name}
          </Badge>
          <div className="flex items-center gap-4 text-sm text-muted-foreground font-ui">
            {publishedAt && (
              <span className="flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" /> {formatDate(publishedAt)}</span>
            )}
            <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> {readingTime} min read</span>
            <span className="flex items-center gap-1.5"><Eye className="h-3.5 w-3.5" /> {viewCount} views</span>
          </div>
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold tracking-tight mb-4 text-balance">
          {title}
        </h1>

        <p className="text-lg text-muted-foreground font-body leading-relaxed max-w-2xl">
          {excerpt}
        </p>
      </div>

      {coverImage && (
        <div className="relative aspect-[21/9] mt-8 rounded-xl overflow-hidden mx-auto max-w-5xl">
          <Image src={coverImage} alt={title} fill className="object-cover" sizes="(max-width: 1280px) 100vw, 1280px" priority />
        </div>
      )}
    </header>
  );
}
