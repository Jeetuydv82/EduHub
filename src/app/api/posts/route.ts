import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions, isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { postCreateSchema } from "@/lib/validations";
import { createSlug, calculateReadingTime } from "@/lib/utils";
import { POSTS_PER_PAGE } from "@/lib/constants";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const { searchParams } = new URL(req.url);

    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(50, parseInt(searchParams.get("limit") || String(POSTS_PER_PAGE)));
    const category = searchParams.get("category");
    const search = searchParams.get("search");
    const status = searchParams.get("status");
    const featured = searchParams.get("featured");

    const where: Record<string, unknown> = {};

    if (session?.user && isAdmin(session.user.role) && status) {
      where.status = status;
    } else {
      where.status = "PUBLISHED";
    }

    if (category) {
      where.category = { slug: category };
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { excerpt: { contains: search, mode: "insensitive" } },
      ];
    }

    if (featured === "true") {
      where.featured = true;
    }

    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        where,
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          coverImage: true,
          readingTime: true,
          viewCount: true,
          publishedAt: true,
          featured: true,
          status: true,
          createdAt: true,
          ...(session?.user ? { content: true } : {}),
          category: {
            select: { id: true, name: true, slug: true, color: true },
          },
          tags: {
            select: { tag: { select: { id: true, name: true, slug: true } } },
          },
          _count: {
            select: { favorites: true, pins: true, views: true },
          },
        },
        orderBy: { publishedAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.post.count({ where }),
    ]);

    return NextResponse.json({
      data: posts,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("GET /api/posts error:", error);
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
    const parsed = postCreateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { tags, ...data } = parsed.data;
    const slug = createSlug(data.title);
    const readingTime = calculateReadingTime(data.content);

    const existingSlug = await prisma.post.findUnique({ where: { slug } });
    const finalSlug = existingSlug ? `${slug}-${Date.now()}` : slug;

    const post = await prisma.post.create({
      data: {
        ...data,
        slug: finalSlug,
        readingTime,
        publishedAt: data.status === "PUBLISHED" ? new Date() : null,
        coverImage: data.coverImage || null,
        tags: tags?.length
          ? {
              create: await Promise.all(
                tags.map(async (tagName: string) => {
                  const tagSlug = createSlug(tagName);
                  const tag = await prisma.tag.upsert({
                    where: { slug: tagSlug },
                    update: {},
                    create: { name: tagName, slug: tagSlug },
                  });
                  return { tagId: tag.id };
                })
              ),
            }
          : undefined,
      },
      include: {
        category: { select: { id: true, name: true, slug: true, color: true } },
        tags: { select: { tag: { select: { id: true, name: true, slug: true } } } },
      },
    });

    if (post.status === "PUBLISHED") {
      try {
        await fetch(`${process.env.NEXTAUTH_URL}/api/embed`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-internal-secret": process.env.INTERNAL_API_SECRET || "",
          },
          body: JSON.stringify({ postId: post.id }),
        });
      } catch {
        console.warn("Embedding generation failed (non-blocking)");
      }
    }

    return NextResponse.json(post, { status: 201 });
  } catch (error) {
    console.error("POST /api/posts error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
