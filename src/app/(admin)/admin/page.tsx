import { prisma } from "@/lib/prisma";
import { StatsCard } from "@/components/analytics/StatsCard";
import { ViewsChart } from "@/components/analytics/ViewsChart";
import { PopularPosts } from "@/components/analytics/PopularPosts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Briefcase, GraduationCap, Users, Eye, Sparkles } from "lucide-react";
import { subDays, format } from "date-fns";
import type { PostCardData } from "@/types";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Admin Dashboard" };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const thirtyDaysAgo = subDays(now, 30);

  const [totalPosts, totalJobs, totalPrograms, totalOpps, totalUsers, viewsThisMonth, topPosts, dailyViews] = await Promise.all([
    prisma.post.count(),
    prisma.job.count(),
    prisma.studyProgram.count(),
    prisma.opportunity.count(),
    prisma.user.count(),
    prisma.postView.count({ where: { createdAt: { gte: startOfMonth } } }),
    prisma.post.findMany({
      select: { id: true, title: true, slug: true, excerpt: true, coverImage: true, readingTime: true, viewCount: true, publishedAt: true, featured: true, category: { select: { name: true, slug: true, color: true } } },
      orderBy: { viewCount: "desc" }, take: 10,
    }) as Promise<PostCardData[]>,
    prisma.postView.groupBy({ by: ["createdAt"], where: { createdAt: { gte: thirtyDaysAgo } }, _count: true }),
  ]);

  const viewsByDay: Record<string, number> = {};
  for (let i = 0; i < 30; i++) viewsByDay[format(subDays(now, i), "yyyy-MM-dd")] = 0;
  for (const v of dailyViews) {
    const d = format(new Date(v.createdAt), "yyyy-MM-dd");
    if (viewsByDay[d] !== undefined) viewsByDay[d] += v._count;
  }
  const viewsPerDay = Object.entries(viewsByDay).map(([date, views]) => ({ date, views })).reverse();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold">Dashboard</h1>
        <p className="text-muted-foreground font-ui mt-1">Overview of your EduHub platform</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard title="Total Posts" value={totalPosts} icon={FileText} />
        <StatsCard title="Views This Month" value={viewsThisMonth} icon={Eye} />
        <StatsCard title="Total Users" value={totalUsers} icon={Users} />
        <StatsCard title="Jobs" value={totalJobs} icon={Briefcase} description={`${totalPrograms} programs · ${totalOpps} opportunities`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader><CardTitle className="text-base font-ui">Views — Last 30 Days</CardTitle></CardHeader>
          <CardContent><ViewsChart data={viewsPerDay} /></CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle className="text-base font-ui">Top Posts</CardTitle></CardHeader>
          <CardContent><PopularPosts posts={topPosts} /></CardContent>
        </Card>
      </div>
    </div>
  );
}
