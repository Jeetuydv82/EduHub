import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { postId } = (await req.json()) as { postId: string };
    if (!postId) return NextResponse.json({ error: "postId required" }, { status: 400 });

    const session = await getServerSession(authOptions);
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";

    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentView = await prisma.postView.findFirst({
      where: { postId, ip, createdAt: { gte: oneDayAgo } },
    });

    if (recentView) return NextResponse.json({ recorded: false });

    await prisma.$transaction([
      prisma.postView.create({
        data: { postId, userId: session?.user?.id || null, ip },
      }),
      prisma.post.update({
        where: { id: postId },
        data: { viewCount: { increment: 1 } },
      }),
    ]);

    return NextResponse.json({ recorded: true });
  } catch (error) {
    console.error("POST /api/analytics/view error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
