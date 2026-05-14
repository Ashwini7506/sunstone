/**
 * Skill rating recompute — deterministic. No LLM in the hot loop.
 *
 * Reads all SkillEvent rows for (user, role, skill) and outputs the current
 * rating, confidence, and level. Recency decay + source-trust weighting.
 *
 * Why this design:
 *   - Auditable: every event is a row; rating is a pure function of events.
 *   - Fast: pure math on a small array (<100 events per skill in practice).
 *   - Versionable: bump RECOMPUTE_VERSION when the formula changes; old
 *     ratings recompute on next event.
 */
import { db } from "@/lib/db";
import type { SkillEvent, SkillEventSource } from "@prisma/client";

export const RECOMPUTE_VERSION = "skill-recompute-v1";

const SOURCE_TRUST: Record<SkillEventSource, number> = {
  QUESTIONNAIRE: 0.55, // self-claim but LLM-rated; combined with confidence
  QUEST_COMPLETION: 0.75, // student actually did the task
  PEER_VERIFICATION: 0.9, // classmate vouched
  EXTERNAL_IMPORT: 0.65, // GitHub/Coursera — uneven quality
  OUTCOME_FEEDBACK: 1.0, // recruiter signal, ground truth
};

const RECENCY_DECAY = 0.2; // recency_weight = 1 / (1 + i * 0.2)
// Confidence saturation: how fast accumulated event weight maps to a 0..1
// confidence. A single questionnaire event at LLM-conf 0.5 yields denom ~0.27;
// with multiplier 2.5 → confidence ~0.68 → enough to bucket past NONE.
const CONFIDENCE_MULTIPLIER = 2.5;

export type SkillLevelStr = "NONE" | "EXPOSURE" | "APPLIED" | "SHIPPED";

export interface RecomputedRating {
  rating: number;
  confidence: number;
  level: SkillLevelStr;
}

export function recomputeFromEvents(events: SkillEvent[]): RecomputedRating {
  if (events.length === 0) {
    return { rating: 0, confidence: 0, level: "NONE" };
  }

  // Sort by recency (newest first)
  const sorted = [...events].sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
  );

  let num = 0;
  let denom = 0;
  for (let i = 0; i < sorted.length; i++) {
    const e = sorted[i];
    const recencyW = 1 / (1 + i * RECENCY_DECAY);
    const trustW = SOURCE_TRUST[e.source] ?? 0.5;
    const w = recencyW * trustW * e.weight;
    num += e.signal * w;
    denom += w;
  }

  const rating = denom > 0 ? num / denom : 0;
  // Confidence rises with total accumulated weight, saturates at 1.
  const confidence = Math.min(1, denom * CONFIDENCE_MULTIPLIER);
  const level = ratingToLevel(rating, confidence);
  return { rating, confidence, level };
}

export function ratingToLevel(
  rating: number,
  confidence: number
): SkillLevelStr {
  // Confidence × rating gates progression. We need MORE evidence (higher
  // confidence) to declare APPLIED or SHIPPED — a single questionnaire signal
  // can take you to EXPOSURE but not past it.
  if (rating < 0.2 || confidence < 0.2) return "NONE";
  if (rating < 0.5) return "EXPOSURE";
  if (rating < 0.75 || confidence < 0.55) return "APPLIED";
  return "SHIPPED";
}

/**
 * Recompute and persist the SkillRating for a single (user, role, skill).
 * Reads all current events, computes, upserts. Pulls latest evidence from
 * the freshest event to populate lastEvidence.
 */
export async function recomputeSkillRating(
  userId: string,
  roleId: string,
  skill: string
): Promise<void> {
  const events = await db.skillEvent.findMany({
    where: { userId, roleId, skill },
    orderBy: { createdAt: "desc" },
  });
  const { rating, confidence, level } = recomputeFromEvents(events);
  const latestEvidence = events[0]?.evidence ?? null;

  await db.skillRating.upsert({
    where: { userId_roleId_skill: { userId, roleId, skill } },
    update: {
      rating,
      confidence,
      level,
      lastEvidence: latestEvidence,
    },
    create: {
      userId,
      roleId,
      skill,
      rating,
      confidence,
      level,
      lastEvidence: latestEvidence,
    },
  });
}

/**
 * Bulk recompute for a (user, role) — used after batch event inserts, e.g.,
 * questionnaire completion seeds N events at once.
 */
export async function recomputeAllSkillsForRole(
  userId: string,
  roleId: string,
  skills: string[]
): Promise<void> {
  for (const skill of skills) {
    await recomputeSkillRating(userId, roleId, skill);
  }
}
