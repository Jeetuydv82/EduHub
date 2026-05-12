import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { MapPin, Building2, Clock, ExternalLink } from "lucide-react";
import type { Metadata } from "next";

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const job = await prisma.job.findUnique({ where: { slug: params.slug }, select: { title: true, company: true } });
  if (!job) return { title: "Not Found" };
  return { title: `${job.title} at ${job.company}` };
}

export default async function JobPage({ params }: { params: { slug: string } }) {
  const job = await prisma.job.findUnique({
    where: { slug: params.slug, status: "PUBLISHED" },
    select: { id: true, title: true, company: true, location: true, type: true, description: true, applyUrl: true, deadline: true, publishedAt: true, category: { select: { name: true, color: true } } },
  });
  if (!job) notFound();

  return (
    <div className="py-12 container-narrow">
      <Badge variant="tag" style={{ backgroundColor: job.category.color + "15", color: job.category.color }} className="mb-4">{job.category.name}</Badge>
      <h1 className="text-3xl font-display font-bold mb-2">{job.title}</h1>
      <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground font-ui mb-6">
        <span className="flex items-center gap-1"><Building2 className="h-4 w-4" />{job.company}</span>
        <span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{job.location}</span>
        <Badge variant="secondary">{job.type}</Badge>
        {job.deadline && <span className="flex items-center gap-1"><Clock className="h-4 w-4" />Deadline: {formatDate(job.deadline)}</span>}
      </div>
      <div className="prose prose-lg dark:prose-invert font-body mb-8" dangerouslySetInnerHTML={{ __html: job.description }} />
      <Button variant="accent" size="lg" asChild>
        <a href={job.applyUrl} target="_blank" rel="noopener noreferrer">Apply Now <ExternalLink className="ml-2 h-4 w-4" /></a>
      </Button>
    </div>
  );
}
