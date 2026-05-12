import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateEmbedding, upsertPostEmbedding, stripHtmlTags } from "@/lib/embeddings";

export async function POST(req: NextRequest) {
  try {
    const secret = req.headers.get("x-internal-secret");
    if (secret !== process.env.INTERNAL_API_SECRET) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { postId } = (await req.json()) as { postId: string };
    if (!postId) return NextResponse.json({ error: "postId required" }, { status: 400 });

    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { title: true, excerpt: true, content: true },
    });

    if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });

    const plainContent = stripHtmlTags(post.content);
    const text = `${post.title}\n\n${post.excerpt}\n\n${plainContent}`;
    const truncated = text.slice(0, 8000);

    const vector = await generateEmbedding(truncated);
    await upsertPostEmbedding(postId, vector);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("POST /api/embed error:", error);
    return NextResponse.json({ error: "Embedding failed" }, { status: 500 });
  }
}
