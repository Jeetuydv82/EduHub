import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { Building2, GraduationCap, Clock, Award, ExternalLink } from "lucide-react";
import type { Metadata } from "next";

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const prog = await prisma.studyProgram.findUnique({ where: { slug: params.slug }, select: { title: true, institution: true } });
  if (!prog) return { title: "Not Found" };
  return { title: `${prog.title} — ${prog.institution}` };
}

export default async function ProgramPage({ params }: { params: { slug: string } }) {
  const prog = await prisma.studyProgram.findUnique({
    where: { slug: params.slug, status: "PUBLISHED" },
    select: { id: true, title: true, institution: true, level: true, duration: true, description: true, applyUrl: true, deadline: true, scholarship: true, publishedAt: true, category: { select: { name: true, color: true } } },
  });
  if (!prog) notFound();

  return (
    <div className="py-12 container-narrow">
      <div className="flex items-center gap-2 mb-4">
        <Badge variant="tag" style={{ backgroundColor: prog.category.color + "15", color: prog.category.color }}>{prog.category.name}</Badge>
        <Badge variant="secondary">{prog.level}</Badge>
        {prog.scholarship && <Badge className="bg-success text-white"><Award className="h-3 w-3 mr-1" />Scholarship Available</Badge>}
      </div>
      <h1 className="text-3xl font-display font-bold mb-2">{prog.title}</h1>
      <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground font-ui mb-6">
        <span className="flex items-center gap-1"><Building2 className="h-4 w-4" />{prog.institution}</span>
        <span className="flex items-center gap-1"><GraduationCap className="h-4 w-4" />{prog.duration}</span>
        {prog.deadline && <span className="flex items-center gap-1"><Clock className="h-4 w-4" />Deadline: {formatDate(prog.deadline)}</span>}
      </div>
      <div className="prose prose-lg dark:prose-invert font-body mb-8" dangerouslySetInnerHTML={{ __html: prog.description }} />
      <Button variant="accent" size="lg" asChild>
        <a href={prog.applyUrl} target="_blank" rel="noopener noreferrer">Apply Now <ExternalLink className="ml-2 h-4 w-4" /></a>
      </Button>
    </div>
  );
}
