"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { adminNavItems, siteConfig } from "@/lib/constants";
import { BookOpen, BarChart3, FileText, Briefcase, GraduationCap, Sparkles, FolderOpen, Users } from "lucide-react";

const iconMap: Record<string, React.ReactNode> = {
  BarChart3: <BarChart3 className="h-4 w-4" />,
  FileText: <FileText className="h-4 w-4" />,
  Briefcase: <Briefcase className="h-4 w-4" />,
  GraduationCap: <GraduationCap className="h-4 w-4" />,
  Sparkles: <Sparkles className="h-4 w-4" />,
  FolderOpen: <FolderOpen className="h-4 w-4" />,
  Users: <Users className="h-4 w-4" />,
};

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex w-64 flex-col border-r border-rule bg-card h-screen sticky top-0">
      <div className="flex h-16 items-center gap-2 px-6 border-b border-rule">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
          <BookOpen className="h-4 w-4 text-primary-foreground" />
        </div>
        <div>
          <span className="font-display font-bold text-sm">{siteConfig.name}</span>
          <span className="block text-[10px] text-muted-foreground font-ui uppercase tracking-widest">Admin</span>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1" aria-label="Admin navigation">
        {adminNavItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 text-sm font-ui font-medium rounded-lg transition-all duration-200",
                isActive
                  ? "bg-primary/10 text-primary shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              )}
            >
              {iconMap[item.icon]}
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-rule">
        <Link href="/" className="flex items-center gap-2 text-xs font-ui text-muted-foreground hover:text-foreground transition-colors">
          ← Back to site
        </Link>
      </div>
    </aside>
  );
}
