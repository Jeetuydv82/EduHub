import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions, isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { categoryCreateSchema } from "@/lib/validations";
import { createSlug } from "@/lib/utils";

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      select: {
        id: true, name: true, slug: true, description: true, color: true, icon: true,
        _count: {
          select: {
            posts: { where: { status: "PUBLISHED" } },
            jobs: { where: { status: "PUBLISHED" } },
            programs: { where: { status: "PUBLISHED" } },
            opportunities: { where: { status: "PUBLISHED" } },
          },
        },
      },
      orderBy: { name: "asc" },
    });
    return NextResponse.json(categories);
  } catch (error) {
    console.error("GET /api/categories error:", error);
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
    const parsed = categoryCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 400 });
    }
    const slug = createSlug(parsed.data.name);
    const category = await prisma.category.create({ data: { ...parsed.data, slug } });
    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    console.error("POST /api/categories error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
