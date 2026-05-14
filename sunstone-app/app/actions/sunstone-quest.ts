"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCurrentUserServer } from "@/lib/get-current-user";
import { log } from "@/lib/logger";
import { computeScore, FORMULA_VERSION } from "@/lib/sunstone/score-engine";
import {
  recomputeAllSkillsForRole,
} from "@/lib/sunstone/skill-recompute";

/**
 * Mark a quest as completed and run the full update loop:
 *   1. Write Quest.status=COMPLETED, .submission, .completedAt
 *   2. For each targetedSkill on the quest, insert a SkillEvent
 *      (source=QUEST_COMPLETION) with signal derived from quest difficulty
 *      and self-rated effort.
 *   3. Recompute SkillRating for each affected skill (deterministic)
 *   4. Recompute Score (new EmploymentReadinessScore row, mark old not-live)
 *   5. Increment StudentMilestone.subQuestsDone
 *   6. Create Activity row (audit + user-facing feed)
 *   7. revalidatePath
 *
 * @param questId      The quest being submitted
 * @param reflection   The student's text reflection (or "")
 * @param selfDifficulty  How hard the student found it: 'EASY' | 'JUST_RIGHT' | 'HARD'
 *                       — adjusts the rating signal (HARD = lower confidence,
 *                       EASY = higher confidence in current rating).
 */
export async function submitQuest(
  questId: string,
  reflection: string,
  selfDifficulty: "EASY" | "JUST_RIGHT" | "HARD" = "JUST_RIGHT"
): Promise<{ ok: true; scoreDelta: number } | { ok: false; error: string }> {
  const user = await getCurrentUserServer();
  const quest = await db.quest.findUnique({
    where: { id: questId },
    include: { milestone: true },
  });
  if (!quest || quest.userId !== user.id) {
    return { ok: false, error: "Quest not found." };
  }
  if (quest.status === "COMPLETED") {
    return { ok: false, error: "Already completed." };
  }

  // Resolve the role this user is targeting (use the live score's role)
  const liveScore = await db.employmentReadinessScore.findFirst({
    where: { userId: user.id, isLive: true },
    orderBy: { computedAt: "desc" },
  });
  if (!liveScore) {
    return { ok: false, error: "No active role/score for this user." };
  }
  const role = await db.roleTaxonomy.findUnique({
    where: { id: liveScore.roleId },
  });
  if (!role) {
    return { ok: false, error: "Role not found." };
  }

  // 1. Mark complete
  await db.quest.update({
    where: { id: questId },
    data: {
      status: "COMPLETED",
      completedAt: new Date(),
      submission: { reflection, selfDifficulty },
    },
  });

  // 2. Write SkillEvents for each targetedSkill
  //    Signal: combines difficulty (harder quest = higher signal)
  //    and selfDifficulty (HARD-for-student = lower signal even on completion).
  const difficultySignal: Record<string, number> = {
    EASY: 0.4,
    MEDIUM: 0.7,
    HARD: 0.9,
  };
  const selfDifficultyAdjustment: Record<string, number> = {
    EASY: 1.0, // student found it easy → confirms current capability
    JUST_RIGHT: 0.85,
    HARD: 0.6, // struggled → caps the rating
  };
  const baseSignal = difficultySignal[quest.difficulty] ?? 0.7;
  const adjustedSignal = baseSignal * selfDifficultyAdjustment[selfDifficulty];
  // Event weight: how much this single quest counts toward the rating —
  // proportional to scoreImpact, capped at 1.
  const eventWeight = Math.min(1, quest.scoreImpact);

  const affectedSkills = (quest.targetedSkills ?? []).filter((s) =>
    role.expectedSkills.includes(s)
  );

  if (affectedSkills.length > 0) {
    await db.skillEvent.createMany({
      data: affectedSkills.map((skill) => ({
        userId: user.id,
        roleId: role.id,
        skill,
        source: "QUEST_COMPLETION" as const,
        signal: adjustedSignal,
        weight: eventWeight,
        evidence: `Quest ${quest.subMilestoneNumber} · ${quest.title}`,
      })),
    });

    // 3. Recompute SkillRatings for the affected skills
    await recomputeAllSkillsForRole(user.id, role.id, affectedSkills);
  }

  // 4. Recompute Score
  const ratings = await db.skillRating.findMany({
    where: { userId: user.id, roleId: role.id },
  });
  const scoreOut = computeScore(ratings, role);
  // Mark other formula versions not-live for this user+role, then upsert
  // the current formula version's row.
  await db.employmentReadinessScore.updateMany({
    where: {
      userId: user.id,
      roleId: role.id,
      isLive: true,
      formulaVersion: { not: scoreOut.formulaVersion },
    },
    data: { isLive: false },
  });
  await db.employmentReadinessScore.upsert({
    where: {
      userId_roleId_formulaVersion: {
        userId: user.id,
        roleId: role.id,
        formulaVersion: scoreOut.formulaVersion,
      },
    },
    update: {
      score: scoreOut.score,
      confidenceMin: scoreOut.confidenceMin,
      confidenceMax: scoreOut.confidenceMax,
      topEvidence: scoreOut.topEvidence,
      gapList: scoreOut.gapList,
      isLive: true,
      computedAt: new Date(),
    },
    create: {
      userId: user.id,
      roleId: role.id,
      score: scoreOut.score,
      confidenceMin: scoreOut.confidenceMin,
      confidenceMax: scoreOut.confidenceMax,
      formulaVersion: scoreOut.formulaVersion,
      topEvidence: scoreOut.topEvidence,
      gapList: scoreOut.gapList,
      isLive: true,
    },
  });
  const scoreDelta = scoreOut.score - liveScore.score;

  // 5. Increment milestone progress
  await db.studentMilestone.update({
    where: { id: quest.milestoneId },
    data: { subQuestsDone: { increment: 1 } },
  });

  // 6. Activity feed
  await db.activity.create({
    data: {
      type: "QUEST_COMPLETED",
      description: `Completed: ${quest.title} (${affectedSkills.join(", ") || "no targeted skills"}). Score ${liveScore.score} → ${scoreOut.score}.`,
      userId: user.id,
    },
  });

  log.info("quest.submitted", {
    userId: user.id,
    questId,
    affectedSkills,
    scoreFrom: liveScore.score,
    scoreTo: scoreOut.score,
    formulaVersion: FORMULA_VERSION,
  });

  // 7. Revalidate
  revalidatePath("/[userId]/workspace/[workspaceId]/dashboard", "layout");

  return { ok: true, scoreDelta };
}
