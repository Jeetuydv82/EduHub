import Link from "next/link";
import { Badge } from "@/components/ui/badge";

interface CategoryBadgeProps {
  name: string;
  slug: string;
  color: string;
}

export function CategoryBadge({ name, slug, color }: CategoryBadgeProps) {
  return (
    <Link href={`/categories/${slug}`}>
      <Badge variant="tag" className="cursor-pointer hover:opacity-80 transition-opacity" style={{ backgroundColor: color + "15", color }}>
        {name}
      </Badge>
    </Link>
  );
}
