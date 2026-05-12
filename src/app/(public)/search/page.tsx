import { SearchBar } from "@/components/search/SearchBar";
import { SearchResults } from "@/components/search/SearchResults";
import type { SearchResult } from "@/types";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Search", description: "Search across all EduHub content." };

async function searchContent(q: string): Promise<{ results: SearchResult[]; total: number }> {
  try {
    const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
    const res = await fetch(`${baseUrl}/api/search?q=${encodeURIComponent(q)}`, { cache: "no-store" });
    if (!res.ok) return { results: [], total: 0 };
    return res.json();
  } catch {
    return { results: [], total: 0 };
  }
}

export default async function SearchPage({ searchParams }: { searchParams: { q?: string } }) {
  const q = searchParams.q || "";
  const { results, total } = q ? await searchContent(q) : { results: [], total: 0 };

  return (
    <div className="py-12 container-wide max-w-3xl mx-auto">
      <h1 className="text-3xl font-display font-bold mb-6">Search</h1>
      <SearchBar defaultValue={q} />
      {q && <p className="text-sm text-muted-foreground font-ui mt-4 mb-6">{total} results for &ldquo;{q}&rdquo;</p>}
      <SearchResults results={results} />
    </div>
  );
}
