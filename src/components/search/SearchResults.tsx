import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import type { SearchResult } from "@/types";
import { FileText, Briefcase, GraduationCap, Sparkles } from "lucide-react";

const typeIcon: Record<string, React.ReactNode> = {
  post: <FileText className="h-4 w-4" />,
  job: <Briefcase className="h-4 w-4" />,
  program: <GraduationCap className="h-4 w-4" />,
  opportunity: <Sparkles className="h-4 w-4" />,
};

const typeLabel: Record<string, string> = {
  post: "Article",
  job: "Job",
  program: "Program",
  opportunity: "Opportunity",
};

const typeHref: Record<string, string> = {
  post: "/blog",
  job: "/jobs",
  program: "/programs",
  opportunity: "/opportunities",
};

export function SearchResults({ results }: { results: SearchResult[] }) {
  if (results.length === 0) return <p className="text-center text-muted-foreground py-8">No results found.</p>;

  return (
    <div className="space-y-4 animate-stagger">
      {results.map((result) => (
        <Link
          key={`${result.type}-${result.id}`}
          href={`${typeHref[result.type]}/${result.slug}`}
          className="block p-4 border border-rule rounded-lg hover:bg-muted/50 transition-colors group"
        >
          <div className="flex items-start gap-3">
            <div className="mt-0.5 text-muted-foreground">{typeIcon[result.type]}</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <Badge variant="secondary" className="text-[10px]">{typeLabel[result.type]}</Badge>
                <Badge variant="tag" style={{ backgroundColor: result.category.color + "15", color: result.category.color }} className="text-[10px]">
                  {result.category.name}
                </Badge>
              </div>
              <h3 className="font-display font-semibold group-hover:text-primary transition-colors">{result.title}</h3>
              <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{result.excerpt}</p>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
