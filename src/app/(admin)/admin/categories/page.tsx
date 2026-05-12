import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Manage Categories" };
export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({
    select: { id: true, name: true, slug: true, description: true, color: true, _count: { select: { posts: true, jobs: true, programs: true, opportunities: true } } },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold">Categories</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <div key={cat.id} className="p-5 border border-rule rounded-xl bg-card">
            <div className="flex items-center gap-3 mb-2">
              <div className="h-8 w-8 rounded-lg" style={{ backgroundColor: cat.color + "20" }} />
              <div>
                <h3 className="font-ui font-semibold text-sm">{cat.name}</h3>
                <p className="text-[10px] text-muted-foreground font-mono">{cat.id}</p>
              </div>
            </div>
            {cat.description && <p className="text-xs text-muted-foreground mb-3">{cat.description}</p>}
            <div className="flex gap-2 flex-wrap">
              <Badge variant="secondary" className="text-[10px]">{cat._count.posts} posts</Badge>
              <Badge variant="secondary" className="text-[10px]">{cat._count.jobs} jobs</Badge>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
