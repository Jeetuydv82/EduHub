import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Manage Programs" };
export const dynamic = "force-dynamic";

export default async function AdminProgramsPage() {
  const programs = await prisma.studyProgram.findMany({
    select: { id: true, title: true, institution: true, level: true, status: true, category: { select: { name: true, color: true } } },
    orderBy: { createdAt: "desc" }, take: 50,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold">Programs</h1>
        <Button asChild><Link href="/admin/programs/new"><Plus className="mr-2 h-4 w-4" />New Program</Link></Button>
      </div>
      <div className="border border-rule rounded-xl overflow-hidden">
        <table className="w-full">
          <thead className="bg-muted/50"><tr className="text-xs font-ui text-muted-foreground uppercase tracking-wider">
            <th className="text-left px-4 py-3">Title</th><th className="text-left px-4 py-3 hidden md:table-cell">Institution</th><th className="text-left px-4 py-3 hidden sm:table-cell">Level</th><th className="text-right px-4 py-3">Actions</th>
          </tr></thead>
          <tbody className="divide-y divide-rule">
            {programs.map((p) => (
              <tr key={p.id} className="hover:bg-muted/30"><td className="px-4 py-3 font-ui text-sm font-medium">{p.title}</td><td className="px-4 py-3 text-sm text-muted-foreground hidden md:table-cell">{p.institution}</td><td className="px-4 py-3 hidden sm:table-cell"><Badge variant="secondary">{p.level}</Badge></td><td className="px-4 py-3 text-right"><Button variant="ghost" size="sm" asChild><Link href={`/admin/programs/${p.id}/edit`}><Pencil className="h-3.5 w-3.5" /></Link></Button></td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
