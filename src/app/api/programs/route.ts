import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions, isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { programCreateSchema } from "@/lib/validations";
import { createSlug } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(50, parseInt(searchParams.get("limit") || "12"));
    const category = searchParams.get("category");
    const search = searchParams.get("search");
    const level = searchParams.get("level");

    const where: Record<string, unknown> = { status: "PUBLISHED" };

    if (category) where.category = { slug: category };
    if (level) where.level = level;
    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { institution: { contains: search, mode: "insensitive" } },
      ];
    }

    const [programs, total] = await Promise.all([
      prisma.studyProgram.findMany({
        where,
        select: {
          id: true,
          title: true,
          slug: true,
          institution: true,
          level: true,
          duration: true,
          description: true,
          applyUrl: true,
          deadline: true,
          scholarship: true,
          viewCount: true,
          publishedAt: true,
          createdAt: true,
          category: { select: { id: true, name: true, slug: true, color: true } },
        },
        orderBy: { publishedAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.studyProgram.count({ where }),
    ]);

    return NextResponse.json({
      data: programs,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("GET /api/programs error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || !isAdmin(session.user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await req.json();
    const parsed = programCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const slug = createSlug(parsed.data.title);
    const existingSlug = await prisma.studyProgram.findUnique({ where: { slug } });
    const finalSlug = existingSlug ? `${slug}-${Date.now()}` : slug;

    const program = await prisma.studyProgram.create({
      data: {
        ...parsed.data,
        slug: finalSlug,
        deadline: parsed.data.deadline ? new Date(parsed.data.deadline) : null,
        publishedAt: parsed.data.status === "PUBLISHED" ? new Date() : null,
      },
      include: {
        category: { select: { id: true, name: true, slug: true, color: true } },
      },
    });

    return NextResponse.json(program, { status: 201 });
  } catch (error) {
    console.error("POST /api/programs error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
