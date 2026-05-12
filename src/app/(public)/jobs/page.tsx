import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Pagination } from "@/components/shared/Pagination";
import { formatDate } from "@/lib/utils";
import { MapPin, Building2, Clock, ExternalLink } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Jobs", description: "Browse education and tech job opportunities on EduHub." };
export const revalidate = 1800;

export default async function JobsPage({ searchParams }: { searchParams: { page?: string; category?: string } }) {
  const page = Math.max(1, parseInt(searchParams.page || "1"));
  const where: Record<string, unknown> = { status: "PUBLISHED" as const };
  if (searchParams.category) where.category = { slug: searchParams.category };

  const [jobs, total] = await Promise.all([
    prisma.job.findMany({
      where, select: { id: true, title: true, slug: true, company: true, location: true, type: true, deadline: true, publishedAt: true, category: { select: { name: true, slug: true, color: true } } },
      orderBy: { publishedAt: "desc" }, skip: (page - 1) * 12, take: 12,
    }),
    prisma.job.count({ where }),
  ]);

  return (
    <div className="py-12 container-wide">
      <h1 className="text-3xl font-display font-bold mb-2">Jobs</h1>
      <p className="text-muted-foreground font-ui mb-8">{total} opportunities available</p>
      <div className="space-y-4 animate-stagger">
        {jobs.map((job) => (
          <Link key={job.id} href={`/jobs/${job.slug}`} className="block p-5 border border-rule rounded-xl bg-card card-hover group">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant="tag" style={{ backgroundColor: job.category.color + "15", color: job.category.color }}>{job.category.name}</Badge>
                  <Badge variant="secondary">{job.type}</Badge>
                </div>
                <h3 className="font-display font-semibold text-lg group-hover:text-primary transition-colors">{job.title}</h3>
                <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1 font-ui">
                  <span className="flex items-center gap-1"><Building2 className="h-3.5 w-3.5" />{job.company}</span>
                  <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{job.location}</span>
                </div>
              </div>
              <div className="text-right text-sm text-muted-foreground font-ui shrink-0">
                {job.deadline && <p className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />Deadline: {formatDate(job.deadline)}</p>}
                {job.publishedAt && <p className="text-xs mt-1">Posted {formatDate(job.publishedAt)}</p>}
              </div>
            </div>
          </Link>
        ))}
        {jobs.length === 0 && <p className="text-center text-muted-foreground py-16">No jobs found.</p>}
      </div>
      <Pagination currentPage={page} totalPages={Math.ceil(total / 12)} basePath="/jobs" searchParams={searchParams as Record<string, string>} />
    </div>
  );
}
