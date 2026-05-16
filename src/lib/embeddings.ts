import { embeddingModel } from "@/lib/gemini";
import { prisma } from "@/lib/prisma";

export async function generateEmbedding(text: string): Promise<number[]> {
  try {
    const result = await embeddingModel.embedContent(text);
    return result.embedding.values;
  } catch (error) {
    console.warn("Failed to generate embedding (Gemini API key missing?):", error);
    return new Array(768).fill(0);
  }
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
  // SQLite doesn't support vector operators. Returning empty array for now.
  console.info("Vector search is disabled in SQLite mode.");
  return [];
}

export async function upsertPostEmbedding(
  postId: string,
  vector: number[]
): Promise<void> {
  // PostEmbedding model was removed for SQLite compatibility.
  console.info("Post embedding upsert skipped in SQLite mode.");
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
