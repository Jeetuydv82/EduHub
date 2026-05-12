import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions, isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { opportunityCreateSchema } from "@/lib/validations";
import { createSlug } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(50, parseInt(searchParams.get("limit") || "12"));
    const category = searchParams.get("category");
    const search = searchParams.get("search");
    const type = searchParams.get("type");

    const where: Record<string, unknown> = { status: "PUBLISHED" };

    if (category) where.category = { slug: category };
    if (type) where.type = type;
    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { organizer: { contains: search, mode: "insensitive" } },
      ];
    }

    const [opportunities, total] = await Promise.all([
      prisma.opportunity.findMany({
        where,
        select: {
          id: true,
          title: true,
          slug: true,
          organizer: true,
          type: true,
          description: true,
          applyUrl: true,
          deadline: true,
          viewCount: true,
          publishedAt: true,
          createdAt: true,
          category: { select: { id: true, name: true, slug: true, color: true } },
        },
        orderBy: { publishedAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.opportunity.count({ where }),
    ]);

    return NextResponse.json({
      data: opportunities,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("GET /api/opportunities error:", error);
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
    const parsed = opportunityCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const slug = createSlug(parsed.data.title);
    const existingSlug = await prisma.opportunity.findUnique({ where: { slug } });
    const finalSlug = existingSlug ? `${slug}-${Date.now()}` : slug;

    const opportunity = await prisma.opportunity.create({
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

    return NextResponse.json(opportunity, { status: 201 });
  } catch (error) {
    console.error("POST /api/opportunities error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
