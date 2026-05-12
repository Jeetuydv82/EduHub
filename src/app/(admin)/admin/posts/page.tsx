import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDateShort } from "@/lib/utils";
import { Plus, Eye, Pencil } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Manage Posts" };
export const dynamic = "force-dynamic";

export default async function AdminPostsPage() {
  const posts = await prisma.post.findMany({
    select: { id: true, title: true, slug: true, status: true, viewCount: true, publishedAt: true, createdAt: true, featured: true, category: { select: { name: true, color: true } } },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  const statusColor: Record<string, string> = { DRAFT: "secondary", PUBLISHED: "default", ARCHIVED: "outline" };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold">Posts</h1>
          <p className="text-sm text-muted-foreground font-ui">{posts.length} total posts</p>
        </div>
        <Button asChild><Link href="/admin/posts/new"><Plus className="mr-2 h-4 w-4" />New Post</Link></Button>
      </div>

      <div className="border border-rule rounded-xl overflow-hidden">
        <table className="w-full">
          <thead className="bg-muted/50">
            <tr className="text-xs font-ui text-muted-foreground uppercase tracking-wider">
              <th className="text-left px-4 py-3">Title</th>
              <th className="text-left px-4 py-3 hidden md:table-cell">Category</th>
              <th className="text-left px-4 py-3 hidden sm:table-cell">Status</th>
              <th className="text-right px-4 py-3 hidden sm:table-cell">Views</th>
              <th className="text-right px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-rule">
            {posts.map((post) => (
              <tr key={post.id} className="hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3">
                  <div className="font-ui font-medium text-sm">{post.title}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{formatDateShort(post.createdAt)}</div>
                </td>
                <td className="px-4 py-3 hidden md:table-cell">
                  <Badge variant="tag" style={{ backgroundColor: post.category.color + "15", color: post.category.color }}>{post.category.name}</Badge>
                </td>
                <td className="px-4 py-3 hidden sm:table-cell">
                  <Badge variant={statusColor[post.status] as "default" | "secondary" | "outline"}>{post.status}</Badge>
                </td>
                <td className="px-4 py-3 text-right text-sm text-muted-foreground hidden sm:table-cell">
                  <span className="flex items-center justify-end gap-1"><Eye className="h-3 w-3" />{post.viewCount}</span>
                </td>
                <td className="px-4 py-3 text-right">
                  <Button variant="ghost" size="sm" asChild><Link href={`/admin/posts/${post.id}/edit`}><Pencil className="h-3.5 w-3.5" /></Link></Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
