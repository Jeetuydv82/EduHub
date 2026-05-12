import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Pagination } from "@/components/shared/Pagination";
import { formatDate } from "@/lib/utils";
import { GraduationCap, Building2, Clock, Award } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Study Programs", description: "Explore study programs from top institutions worldwide." };
export const revalidate = 1800;

export default async function ProgramsPage({ searchParams }: { searchParams: { page?: string } }) {
  const page = Math.max(1, parseInt(searchParams.page || "1"));
  const [programs, total] = await Promise.all([
    prisma.studyProgram.findMany({
      where: { status: "PUBLISHED" },
      select: { id: true, title: true, slug: true, institution: true, level: true, duration: true, deadline: true, scholarship: true, publishedAt: true, category: { select: { name: true, slug: true, color: true } } },
      orderBy: { publishedAt: "desc" }, skip: (page - 1) * 12, take: 12,
    }),
    prisma.studyProgram.count({ where: { status: "PUBLISHED" } }),
  ]);

  return (
    <div className="py-12 container-wide">
      <h1 className="text-3xl font-display font-bold mb-2">Study Programs</h1>
      <p className="text-muted-foreground font-ui mb-8">{total} programs available</p>
      <div className="grid gap-4 md:grid-cols-2 animate-stagger">
        {programs.map((prog) => (
          <Link key={prog.id} href={`/programs/${prog.slug}`} className="p-5 border border-rule rounded-xl bg-card card-hover group">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="tag" style={{ backgroundColor: prog.category.color + "15", color: prog.category.color }}>{prog.category.name}</Badge>
              <Badge variant="secondary">{prog.level}</Badge>
              {prog.scholarship && <Badge className="bg-success text-white"><Award className="h-3 w-3 mr-1" />Scholarship</Badge>}
            </div>
            <h3 className="font-display font-semibold text-lg group-hover:text-primary transition-colors">{prog.title}</h3>
            <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground mt-2 font-ui">
              <span className="flex items-center gap-1"><Building2 className="h-3.5 w-3.5" />{prog.institution}</span>
              <span className="flex items-center gap-1"><GraduationCap className="h-3.5 w-3.5" />{prog.duration}</span>
              {prog.deadline && <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />Deadline: {formatDate(prog.deadline)}</span>}
            </div>
          </Link>
        ))}
        {programs.length === 0 && <p className="text-center text-muted-foreground py-16 col-span-2">No programs found.</p>}
      </div>
      <Pagination currentPage={page} totalPages={Math.ceil(total / 12)} basePath="/programs" />
    </div>
  );
}
