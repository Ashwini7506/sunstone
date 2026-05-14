/**
 * Resolve a student's target role chip(s) from Q16 to a RoleTaxonomy row.
 *
 * Q16 has 25+ chips — many don't have a Sunstone-supported role taxonomy yet
 * (e.g., "Marketing", "HR", "Investment Banking", "I want to explore and
 * find out"). For V1, we map unsupported chips to **Product Manager** (the
 * RAG-enabled default) and flag it as a fallback so the UI can show "we
 * defaulted you to PM because X — pick again from settings".
 *
 * Resolution order:
 *   1. Exact case-insensitive displayName match
 *   2. Slug match (lowercased + hyphenated chip)
 *   3. Substring match against role displayNames
 *   4. Hard-coded chip → slug aliases
 *   5. Fallback to product-manager
 */
import { db } from "@/lib/db";
import type { RoleTaxonomy } from "@prisma/client";

// Explicit aliases for chips that don't auto-resolve. Add more as new chips
// are introduced. Maps Q16 chip text → RoleTaxonomy.slug.
const CHIP_ALIASES: Record<string, string> = {
  // Direct mappings
  "ux / product designer": "ux-product-designer",
  consulting: "consultant",

  // Adjacent professions — best-fit until we add their own taxonomies
  marketing: "product-manager", // marketing PMs / growth often overlap
  "sales / business development": "business-analyst",
  operations: "business-analyst",
  "content / creator": "ux-product-designer",
  teaching: "business-analyst",
  "finance / fp&a": "business-analyst",
  "investment banking": "consultant",
  hr: "business-analyst",
  mba: "consultant",
  entrepreneurship: "product-manager",

  // Catch-all "explore" chips → PM (RAG-enabled, broadest role)
  "i don't know yet": "product-manager",
  "i want to explore and find out": "product-manager",
};

const FALLBACK_SLUG = "product-manager";

export interface ResolvedRole {
  role: RoleTaxonomy;
  matchType:
    | "exact"
    | "slug"
    | "substring"
    | "alias"
    | "fallback";
  pickedChip: string | null;
}

export async function resolveTargetRole(
  targetRoles: string[] | null | undefined
): Promise<ResolvedRole | null> {
  const allRoles = await db.roleTaxonomy.findMany();
  const bySlug = new Map(allRoles.map((r) => [r.slug, r]));
  const byNormalisedName = new Map(
    allRoles.map((r) => [r.displayName.toLowerCase().trim(), r])
  );

  const candidates = (targetRoles ?? []).map((c) => c.trim()).filter(Boolean);

  for (const chip of candidates) {
    const lower = chip.toLowerCase();

    // 1. Exact case-insensitive match against displayName
    const exact = byNormalisedName.get(lower);
    if (exact) return { role: exact, matchType: "exact", pickedChip: chip };

    // 2. Slugified match
    const slug = lower
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const slugged = bySlug.get(slug);
    if (slugged) return { role: slugged, matchType: "slug", pickedChip: chip };

    // 3. Substring (handles minor wording diffs, e.g., "Data Scientist (ML)")
    for (const [name, role] of byNormalisedName) {
      if (lower.includes(name) || name.includes(lower)) {
        return { role, matchType: "substring", pickedChip: chip };
      }
    }

    // 4. Alias table
    const aliasSlug = CHIP_ALIASES[lower];
    if (aliasSlug) {
      const aliased = bySlug.get(aliasSlug);
      if (aliased) return { role: aliased, matchType: "alias", pickedChip: chip };
    }
  }

  // 5. Fallback to PM
  const fallback = bySlug.get(FALLBACK_SLUG);
  if (!fallback) return null; // RoleTaxonomy not seeded; caller must handle
  return {
    role: fallback,
    matchType: "fallback",
    pickedChip: candidates[0] ?? null,
  };
}
