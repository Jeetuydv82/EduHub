"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface FilterPanelProps {
  categories: Array<{ slug: string; name: string; color: string }>;
  activeCategory: string | null;
  onCategoryChange: (slug: string | null) => void;
}

export function FilterPanel({ categories, activeCategory, onCategoryChange }: FilterPanelProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant={activeCategory === null ? "default" : "outline"}
        size="sm"
        onClick={() => onCategoryChange(null)}
        className="rounded-full text-xs"
      >
        All
      </Button>
      {categories.map((cat) => (
        <Button
          key={cat.slug}
          variant={activeCategory === cat.slug ? "default" : "outline"}
          size="sm"
          onClick={() => onCategoryChange(cat.slug)}
          className={cn("rounded-full text-xs", activeCategory === cat.slug && "border-transparent")}
          style={activeCategory === cat.slug ? { backgroundColor: cat.color, color: "#fff" } : undefined}
        >
          {cat.name}
        </Button>
      ))}
    </div>
  );
}
