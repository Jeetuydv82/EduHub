import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDateShort } from "@/lib/utils";
import { Plus, Pencil } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Manage Jobs" };
export const dynamic = "force-dynamic";

export default async function AdminJobsPage() {
  const jobs = await prisma.job.findMany({
    select: { id: true, title: true, company: true, status: true, createdAt: true, category: { select: { name: true, color: true } } },
    orderBy: { createdAt: "desc" }, take: 50,
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold">Jobs</h1>
        <Button asChild><Link href="/admin/jobs/new"><Plus className="mr-2 h-4 w-4" />New Job</Link></Button>
      </div>
      <div className="border border-rule rounded-xl overflow-hidden">
        <table className="w-full">
          <thead className="bg-muted/50"><tr className="text-xs font-ui text-muted-foreground uppercase tracking-wider">
            <th className="text-left px-4 py-3">Title</th><th className="text-left px-4 py-3 hidden md:table-cell">Company</th><th className="text-left px-4 py-3 hidden sm:table-cell">Status</th><th className="text-right px-4 py-3">Actions</th>
          </tr></thead>
          <tbody className="divide-y divide-rule">
            {jobs.map((job) => (
              <tr key={job.id} className="hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3 font-ui text-sm font-medium">{job.title}</td>
                <td className="px-4 py-3 text-sm text-muted-foreground hidden md:table-cell">{job.company}</td>
                <td className="px-4 py-3 hidden sm:table-cell"><Badge variant={job.status === "PUBLISHED" ? "default" : "secondary"}>{job.status}</Badge></td>
                <td className="px-4 py-3 text-right"><Button variant="ghost" size="sm" asChild><Link href={`/admin/jobs/${job.id}/edit`}><Pencil className="h-3.5 w-3.5" /></Link></Button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
