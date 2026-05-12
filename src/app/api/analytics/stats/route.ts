import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions, isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { subDays, startOfDay, format } from "date-fns";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || !isAdmin(session.user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const now = new Date();
    const thirtyDaysAgo = subDays(now, 30);
    const sevenDaysAgo = subDays(now, 7);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [totalPosts, totalJobs, totalPrograms, totalOpportunities, totalUsers, viewsThisMonth, newUsersThisWeek, topPosts, dailyViews] = await Promise.all([
      prisma.post.count(),
      prisma.job.count(),
      prisma.studyProgram.count(),
      prisma.opportunity.count(),
      prisma.user.count(),
      prisma.postView.count({ where: { createdAt: { gte: startOfMonth } } }),
      prisma.user.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
      prisma.post.findMany({
        select: { id: true, title: true, slug: true, excerpt: true, coverImage: true, readingTime: true, viewCount: true, publishedAt: true, featured: true, category: { select: { name: true, slug: true, color: true } } },
        orderBy: { viewCount: "desc" },
        take: 10,
      }),
      prisma.postView.groupBy({
        by: ["createdAt"],
        where: { createdAt: { gte: thirtyDaysAgo } },
        _count: true,
      }),
    ]);

    const viewsByDay: Record<string, number> = {};
    for (let i = 0; i < 30; i++) {
      viewsByDay[format(subDays(now, i), "yyyy-MM-dd")] = 0;
    }
    for (const view of dailyViews) {
      const day = format(new Date(view.createdAt), "yyyy-MM-dd");
      if (viewsByDay[day] !== undefined) viewsByDay[day] += view._count;
    }

    const viewsPerDay = Object.entries(viewsByDay).map(([date, views]) => ({ date, views })).reverse();

    return NextResponse.json({
      totalPosts, totalJobs, totalPrograms, totalOpportunities,
      totalUsers, viewsThisMonth, newUsersThisWeek,
      topPosts, viewsPerDay,
    });
  } catch (error) {
    console.error("GET /api/analytics/stats error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
