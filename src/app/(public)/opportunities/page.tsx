import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Pagination } from "@/components/shared/Pagination";
import { formatDate } from "@/lib/utils";
import { Building2, Clock, Sparkles } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Opportunities", description: "Discover grants, fellowships, scholarships, and competitions." };
export const revalidate = 1800;

export default async function OpportunitiesPage({ searchParams }: { searchParams: { page?: string } }) {
  const page = Math.max(1, parseInt(searchParams.page || "1"));
  const [opps, total] = await Promise.all([
    prisma.opportunity.findMany({
      where: { status: "PUBLISHED" },
      select: { id: true, title: true, slug: true, organizer: true, type: true, deadline: true, publishedAt: true, category: { select: { name: true, slug: true, color: true } } },
      orderBy: { publishedAt: "desc" }, skip: (page - 1) * 12, take: 12,
    }),
    prisma.opportunity.count({ where: { status: "PUBLISHED" } }),
  ]);

  return (
    <div className="py-12 container-wide">
      <h1 className="text-3xl font-display font-bold mb-2">Opportunities</h1>
      <p className="text-muted-foreground font-ui mb-8">{total} opportunities available</p>
      <div className="space-y-4 animate-stagger">
        {opps.map((opp) => (
          <Link key={opp.id} href={`/opportunities/${opp.slug}`} className="block p-5 border border-rule rounded-xl bg-card card-hover group">
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="tag" style={{ backgroundColor: opp.category.color + "15", color: opp.category.color }}>{opp.category.name}</Badge>
              <Badge variant="secondary"><Sparkles className="h-3 w-3 mr-1" />{opp.type}</Badge>
            </div>
            <h3 className="font-display font-semibold text-lg group-hover:text-primary transition-colors">{opp.title}</h3>
            <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1 font-ui">
              <span className="flex items-center gap-1"><Building2 className="h-3.5 w-3.5" />{opp.organizer}</span>
              {opp.deadline && <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />Deadline: {formatDate(opp.deadline)}</span>}
            </div>
          </Link>
        ))}
        {opps.length === 0 && <p className="text-center text-muted-foreground py-16">No opportunities found.</p>}
      </div>
      <Pagination currentPage={page} totalPages={Math.ceil(total / 12)} basePath="/opportunities" />
    </div>
  );
}
