import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Manage Opportunities" };
export const dynamic = "force-dynamic";

export default async function AdminOpportunitiesPage() {
  const opps = await prisma.opportunity.findMany({
    select: { id: true, title: true, organizer: true, type: true, status: true, category: { select: { name: true, color: true } } },
    orderBy: { createdAt: "desc" }, take: 50,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold">Opportunities</h1>
        <Button asChild><Link href="/admin/opportunities/new"><Plus className="mr-2 h-4 w-4" />New Opportunity</Link></Button>
      </div>
      <div className="border border-rule rounded-xl overflow-hidden">
        <table className="w-full">
          <thead className="bg-muted/50"><tr className="text-xs font-ui text-muted-foreground uppercase tracking-wider">
            <th className="text-left px-4 py-3">Title</th><th className="text-left px-4 py-3 hidden md:table-cell">Organizer</th><th className="text-left px-4 py-3 hidden sm:table-cell">Type</th><th className="text-right px-4 py-3">Actions</th>
          </tr></thead>
          <tbody className="divide-y divide-rule">
            {opps.map((o) => (
              <tr key={o.id} className="hover:bg-muted/30"><td className="px-4 py-3 font-ui text-sm font-medium">{o.title}</td><td className="px-4 py-3 text-sm text-muted-foreground hidden md:table-cell">{o.organizer}</td><td className="px-4 py-3 hidden sm:table-cell"><Badge variant="secondary">{o.type}</Badge></td><td className="px-4 py-3 text-right"><Button variant="ghost" size="sm" asChild><Link href={`/admin/opportunities/${o.id}/edit`}><Pencil className="h-3.5 w-3.5" /></Link></Button></td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
