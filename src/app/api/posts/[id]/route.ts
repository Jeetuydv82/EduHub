import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions, isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { postUpdateSchema } from "@/lib/validations";
import { calculateReadingTime, createSlug } from "@/lib/utils";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    const post = await prisma.post.findUnique({
      where: { id: params.id },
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
        updatedAt: true,
        content: true,
        categoryId: true,
        category: { select: { id: true, name: true, slug: true, color: true } },
        tags: { select: { tag: { select: { id: true, name: true, slug: true } } } },
        _count: { select: { favorites: true, pins: true, views: true } },
      },
    });

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    if (post.status !== "PUBLISHED" && (!session?.user || !isAdmin(session.user.role))) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const responsePost = session?.user ? post : { ...post, content: undefined };

    return NextResponse.json(responsePost);
  } catch (error) {
    console.error("GET /api/posts/[id] error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || !isAdmin(session.user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await req.json();
    const parsed = postUpdateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const existing = await prisma.post.findUnique({
      where: { id: params.id },
      select: { status: true, publishedAt: true, content: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    const { tags, ...data } = parsed.data;
    const updateData: Record<string, unknown> = { ...data };

    if (data.content) {
      updateData.readingTime = calculateReadingTime(data.content);
    }

    if (data.title) {
      updateData.slug = createSlug(data.title);
    }

    if (data.status === "PUBLISHED" && !existing.publishedAt) {
      updateData.publishedAt = new Date();
    }

    if (data.coverImage === "") {
      updateData.coverImage = null;
    }

    if (tags !== undefined) {
      await prisma.postTag.deleteMany({ where: { postId: params.id } });

      if (tags.length > 0) {
        for (const tagName of tags) {
          const tagSlug = createSlug(tagName);
          const tag = await prisma.tag.upsert({
            where: { slug: tagSlug },
            update: {},
            create: { name: tagName, slug: tagSlug },
          });
          await prisma.postTag.create({
            data: { postId: params.id, tagId: tag.id },
          });
        }
      }
    }

    const post = await prisma.post.update({
      where: { id: params.id },
      data: updateData,
      include: {
        category: { select: { id: true, name: true, slug: true, color: true } },
        tags: { select: { tag: { select: { id: true, name: true, slug: true } } } },
      },
    });

    if (
      post.status === "PUBLISHED" &&
      (data.content !== undefined || data.title !== undefined || data.excerpt !== undefined)
    ) {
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
        console.warn("Embedding re-generation failed (non-blocking)");
      }
    }

    return NextResponse.json(post);
  } catch (error) {
    console.error("PATCH /api/posts/[id] error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user || !isAdmin(session.user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    await prisma.post.delete({ where: { id: params.id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/posts/[id] error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
