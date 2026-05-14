/**
 * Q5 Quest Variance Logic — picks today's quest from the AVAILABLE pool for
 * a student. Deterministic, no LLM. Reads student state and applies variance
 * ratios to keep the journey from feeling monotonous.
 *
 * Variance ratio (from docs): 50% MEDIUM, 25% HARD, 15% EASY, 10% free days.
 * V1: pick first AVAILABLE in order, but break a same-difficulty streak.
 */
import { db } from "@/lib/db";
import type { Quest } from "@prisma/client";

const STREAK_LIMIT = 3;

export async function pickTodaysQuest(userId: string): Promise<Quest | null> {
  // ONE query fetches both pools (AVAILABLE + recent COMPLETED) in a single
  // round-trip. We split client-side.
  const quests = await db.quest.findMany({
    where: {
      userId,
      status: { in: ["AVAILABLE", "COMPLETED"] },
    },
    orderBy: [
      { status: "asc" }, // AVAILABLE before COMPLETED alphabetically
      { orderInMilestone: "asc" },
      { completedAt: "desc" },
    ],
  });

  const available = quests
    .filter((q) => q.status === "AVAILABLE")
    .sort((a, b) => a.orderInMilestone - b.orderInMilestone);
  if (available.length === 0) return null;

  const recent = quests
    .filter((q) => q.status === "COMPLETED" && q.completedAt)
    .sort((a, b) => b.completedAt!.getTime() - a.completedAt!.getTime())
    .slice(0, STREAK_LIMIT);

  if (recent.length === STREAK_LIMIT) {
    const allSame = recent.every((q) => q.difficulty === recent[0].difficulty);
    if (allSame) {
      const different = available.find(
        (q) => q.difficulty !== recent[0].difficulty
      );
      if (different) return different;
    }
  }
  return available[0];
}
