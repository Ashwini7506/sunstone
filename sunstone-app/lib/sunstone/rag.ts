/**
 * RAG retrieval — V1 uses Postgres full-text search over RagChunk.content.
 * No embeddings yet; literal keyword matching is enough for well-known
 * framework names (RICE, AARRR, PRD, JTBD, etc.).
 *
 * Migration path: add `embedding vector(1536)` column to RagChunk + pgvector
 * extension. Swap the query to a similarity ORDER BY. Same interface, no
 * caller changes.
 */
import { db } from "@/lib/db";

export interface RetrievedChunk {
  id: string;
  source: string;
  title: string;
  content: string;
  tags: string[];
}

/**
 * Retrieve top-k chunks from this role's corpus matching the query.
 *
 * @param roleSlug  RoleTaxonomy.slug to scope retrieval (e.g., "product-manager")
 * @param query     free-text query — typically skill names + sub-milestone theme
 * @param k         max chunks to return (default 5)
 */
export async function retrieveForRole(
  roleSlug: string,
  query: string,
  k = 5
): Promise<RetrievedChunk[]> {
  if (!query || !query.trim()) return [];

  // Postgres FTS via $queryRawUnsafe — uses websearch_to_tsquery for natural
  // input. ts_rank scores results by term frequency × document length.
  // We avoid creating a generated tsv column to keep migrations simple;
  // computing tsv inline is fine for a small corpus (<10k chunks per role).
  type Row = {
    id: string;
    source: string;
    title: string;
    content: string;
    tags: string[];
  };
  const rows = await db.$queryRaw<Row[]>`
    SELECT id, source, title, content, tags
    FROM "RagChunk"
    WHERE "roleSlug" = ${roleSlug}
      AND to_tsvector('english', coalesce(title, '') || ' ' || content)
          @@ websearch_to_tsquery('english', ${query})
    ORDER BY ts_rank(
      to_tsvector('english', coalesce(title, '') || ' ' || content),
      websearch_to_tsquery('english', ${query})
    ) DESC
    LIMIT ${k}
  `;
  return rows;
}

/**
 * Cheap fallback: when FTS returns nothing (sparse corpus / no matches),
 * return the top-k highest-priority chunks for this role (any tag).
 */
export async function retrieveFallback(
  roleSlug: string,
  k = 5
): Promise<RetrievedChunk[]> {
  const rows = await db.ragChunk.findMany({
    where: { roleSlug },
    select: {
      id: true,
      source: true,
      title: true,
      content: true,
      tags: true,
    },
    take: k,
    orderBy: { createdAt: "asc" },
  });
  return rows;
}

export function chunksToPromptBlock(chunks: RetrievedChunk[]): string {
  if (chunks.length === 0) return "";
  return chunks
    .map((c) => `[${c.source.toUpperCase()}] ${c.title}\n${c.content}`)
    .join("\n\n---\n\n");
}
