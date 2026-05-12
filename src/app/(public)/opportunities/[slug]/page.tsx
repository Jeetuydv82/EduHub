import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { Building2, Clock, Sparkles, ExternalLink } from "lucide-react";
import type { Metadata } from "next";

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const opp = await prisma.opportunity.findUnique({ where: { slug: params.slug }, select: { title: true } });
  return { title: opp?.title || "Not Found" };
}

export default async function OpportunityPage({ params }: { params: { slug: string } }) {
  const opp = await prisma.opportunity.findUnique({
    where: { slug: params.slug, status: "PUBLISHED" },
    select: { id: true, title: true, organizer: true, type: true, description: true, applyUrl: true, deadline: true, publishedAt: true, category: { select: { name: true, color: true } } },
  });
  if (!opp) notFound();

  return (
    <div className="py-12 container-narrow">
      <div className="flex items-center gap-2 mb-4">
        <Badge variant="tag" style={{ backgroundColor: opp.category.color + "15", color: opp.category.color }}>{opp.category.name}</Badge>
        <Badge variant="secondary"><Sparkles className="h-3 w-3 mr-1" />{opp.type}</Badge>
      </div>
      <h1 className="text-3xl font-display font-bold mb-2">{opp.title}</h1>
      <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground font-ui mb-6">
        <span className="flex items-center gap-1"><Building2 className="h-4 w-4" />{opp.organizer}</span>
        {opp.deadline && <span className="flex items-center gap-1"><Clock className="h-4 w-4" />Deadline: {formatDate(opp.deadline)}</span>}
      </div>
      <div className="prose prose-lg dark:prose-invert font-body mb-8" dangerouslySetInnerHTML={{ __html: opp.description }} />
      <Button variant="accent" size="lg" asChild>
        <a href={opp.applyUrl} target="_blank" rel="noopener noreferrer">Apply Now <ExternalLink className="ml-2 h-4 w-4" /></a>
      </Button>
    </div>
  );
}
