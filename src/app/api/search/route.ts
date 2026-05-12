import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateEmbedding, findSimilarPosts } from "@/lib/embeddings";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q");
    const type = searchParams.get("type");
    const category = searchParams.get("category");

    if (!q) return NextResponse.json({ results: [], total: 0 });

    const categoryFilter = category ? { category: { slug: category } } : {};
    const baseWhere = { status: "PUBLISHED" as const, ...categoryFilter };

    const searchPromises: Promise<unknown[]>[] = [];

    if (!type || type === "post") {
      searchPromises.push(
        prisma.post.findMany({
          where: { ...baseWhere, OR: [{ title: { contains: q, mode: "insensitive" } }, { excerpt: { contains: q, mode: "insensitive" } }] },
          select: { id: true, title: true, slug: true, excerpt: true, category: { select: { name: true, slug: true, color: true } } },
          take: 10,
        }).then(r => r.map(p => ({ ...p, type: "post" as const })))
      );
    }
    if (!type || type === "job") {
      searchPromises.push(
        prisma.job.findMany({
          where: { ...baseWhere, OR: [{ title: { contains: q, mode: "insensitive" } }, { company: { contains: q, mode: "insensitive" } }] },
          select: { id: true, title: true, slug: true, description: true, category: { select: { name: true, slug: true, color: true } } },
          take: 10,
        }).then(r => r.map(j => ({ ...j, excerpt: (j.description || "").slice(0, 200), type: "job" as const })))
      );
    }
    if (!type || type === "program") {
      searchPromises.push(
        prisma.studyProgram.findMany({
          where: { ...baseWhere, OR: [{ title: { contains: q, mode: "insensitive" } }, { institution: { contains: q, mode: "insensitive" } }] },
          select: { id: true, title: true, slug: true, description: true, category: { select: { name: true, slug: true, color: true } } },
          take: 10,
        }).then(r => r.map(p => ({ ...p, excerpt: (p.description || "").slice(0, 200), type: "program" as const })))
      );
    }
    if (!type || type === "opportunity") {
      searchPromises.push(
        prisma.opportunity.findMany({
          where: { ...baseWhere, OR: [{ title: { contains: q, mode: "insensitive" } }, { organizer: { contains: q, mode: "insensitive" } }] },
          select: { id: true, title: true, slug: true, description: true, category: { select: { name: true, slug: true, color: true } } },
          take: 10,
        }).then(r => r.map(o => ({ ...o, excerpt: (o.description || "").slice(0, 200), type: "opportunity" as const })))
      );
    }

    let semanticResults: unknown[] = [];
    const wordCount = q.split(/\s+/).length;
    if (wordCount > 3 && (!type || type === "post")) {
      try {
        const queryVector = await generateEmbedding(q);
        semanticResults = (await findSimilarPosts(queryVector, 5)).map(p => ({ ...p, type: "post" as const }));
      } catch {
        console.warn("Semantic search failed (non-blocking)");
      }
    }

    const allTextResults = (await Promise.all(searchPromises)).flat();
    const seenIds = new Set(allTextResults.map((r: Record<string, unknown>) => r.id as string));
    const uniqueSemantic = (semanticResults as Record<string, unknown>[]).filter(r => !seenIds.has(r.id as string));
    const merged = [...allTextResults, ...uniqueSemantic];

    return NextResponse.json({ results: merged, total: merged.length });
  } catch (error) {
    console.error("GET /api/search error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
