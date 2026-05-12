import { embeddingModel } from "@/lib/gemini";
import { prisma } from "@/lib/prisma";
import type { Post } from "@prisma/client";

export async function generateEmbedding(text: string): Promise<number[]> {
  const result = await embeddingModel.embedContent(text);
  return result.embedding.values;
}

export async function findSimilarPosts(
  vector: number[],
  limit = 5
): Promise<
  Array<{
    id: string;
    title: string;
    excerpt: string;
    slug: string;
    similarity: number;
  }>
> {
  const vectorString = `[${vector.join(",")}]`;

  const results = await prisma.$queryRaw<
    Array<{
      id: string;
      title: string;
      excerpt: string;
      slug: string;
      similarity: number;
    }>
  >`
    SELECT p.id, p.title, p.excerpt, p.slug,
           1 - (pe.vector <=> ${vectorString}::vector) AS similarity
    FROM "PostEmbedding" pe
    JOIN "Post" p ON p.id = pe."postId"
    WHERE p.status = 'PUBLISHED'
      AND pe.vector IS NOT NULL
    ORDER BY pe.vector <=> ${vectorString}::vector
    LIMIT ${limit}
  `;

  return results;
}

export async function upsertPostEmbedding(
  postId: string,
  vector: number[]
): Promise<void> {
  const vectorString = `[${vector.join(",")}]`;

  await prisma.$executeRaw`
    INSERT INTO "PostEmbedding" (id, "postId", vector, "updatedAt")
    VALUES (gen_random_uuid(), ${postId}, ${vectorString}::vector, NOW())
    ON CONFLICT ("postId")
    DO UPDATE SET vector = ${vectorString}::vector, "updatedAt" = NOW()
  `;
}

export function stripHtmlTags(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}
