import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { pinSchema } from "@/lib/validations";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const pins = await prisma.pin.findMany({
      where: { userId: session.user.id },
      select: {
        id: true, createdAt: true,
        post: {
          select: {
            id: true, title: true, slug: true, excerpt: true, coverImage: true,
            readingTime: true, viewCount: true, publishedAt: true,
            category: { select: { name: true, slug: true, color: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(pins);
  } catch (error) {
    console.error("GET /api/pins error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const parsed = pinSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

    const existing = await prisma.pin.findUnique({
      where: { userId_postId: { userId: session.user.id, postId: parsed.data.postId } },
    });

    if (existing) {
      await prisma.pin.delete({ where: { id: existing.id } });
      return NextResponse.json({ pinned: false });
    }

    await prisma.pin.create({
      data: { userId: session.user.id, postId: parsed.data.postId },
    });
    return NextResponse.json({ pinned: true });
  } catch (error) {
    console.error("POST /api/pins error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
