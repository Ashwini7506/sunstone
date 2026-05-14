import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUserServer } from "@/lib/get-current-user";
import { db } from "@/lib/db";
import { computeScore, FORMULA_VERSION } from "@/lib/sunstone/score-engine";
import {
  planMilestones,
  PLANNER_VERSION,
} from "@/lib/sunstone/milestone-planner";
import { generateQuests, QUEST_GEN_VERSION } from "@/lib/sunstone/quest-gen";
import {
  rateSkillsFromQuestionnaire,
  RATER_VERSION,
} from "@/lib/sunstone/skill-rater";
import { recomputeAllSkillsForRole } from "@/lib/sunstone/skill-recompute";
import { resolveTargetRole } from "@/lib/sunstone/role-resolver";
import { log } from "@/lib/logger";

/**
 * GET /api/sunstone/replan — gracefully redirects to dashboard. Some
 * browsers retry the form action URL on Reload, which would otherwise 405.
 */
export async function GET(req: NextRequest) {
  return NextResponse.redirect(new URL("/", req.url), 303);
}

/**
 * POST /api/sunstone/replan
 *
 * Wipes existing StudentMilestone + Quest rows for the user and regenerates
 * via the planner + quest-gen LLMs. Used by the dashboard "Regenerate plan"
 * CTA when onboarding's LLM call failed (or when the formula changes).
 */
export async function POST() {
  const user = await getCurrentUserServer();
  if (!user.questionnaireCompleted) {
    return NextResponse.json(
      { ok: false, error: "Questionnaire not complete." },
      { status: 400 }
    );
  }

  // Resolve target role with the fuzzy resolver (aliases unsupported chips
  // to product-manager so replan never bails on "I want to explore" etc.).
  const resolved = await resolveTargetRole(user.targetRoles);
  const role = resolved?.role ?? null;
  if (!role) {
    return NextResponse.json(
      { ok: false, error: "RoleTaxonomy not seeded — run prisma/seed-roles.ts." },
      { status: 500 }
    );
  }
  log.info("replan.role_resolved", {
    userId: user.id,
    slug: role.slug,
    matchType: resolved?.matchType,
    pickedChip: resolved?.pickedChip,
  });

  // Wipe existing plan + skill ratings/events (we'll re-rate from scratch)
  await db.quest.deleteMany({ where: { userId: user.id } });
  await db.studentMilestone.deleteMany({ where: { userId: user.id } });
  await db.skillEvent.deleteMany({
    where: { userId: user.id, roleId: role.id, source: "QUESTIONNAIRE" },
  });
  await db.skillRating.deleteMany({
    where: { userId: user.id, roleId: role.id },
  });

  // Re-rate skills from current questionnaire answers
  const answers = await db.questionnaireAnswer.findMany({
    where: { userId: user.id },
  });
  try {
    const rated = await rateSkillsFromQuestionnaire({
      studentName: user.name,
      semester: user.semester ?? 6,
      branch: user.branch ?? "Engineering",
      targetRole: {
        slug: role.slug,
        displayName: role.displayName,
        expectedSkills: role.expectedSkills,
      },
      answers: answers.map((a) => ({
        questionId: a.questionId,
        questionText: a.questionText,
        answer: a.answer,
        skipped: a.skipped,
        phase: a.phase,
      })),
    });
    await db.skillEvent.createMany({
      data: rated.map((r) => ({
        userId: user.id,
        roleId: role.id,
        skill: r.skill,
        source: "QUESTIONNAIRE" as const,
        signal: r.rating,
        weight: r.confidence,
        evidence: r.evidence || null,
      })),
    });
    await recomputeAllSkillsForRole(user.id, role.id, role.expectedSkills);
    log.info("replan.skills_rated", { userId: user.id, raterVersion: RATER_VERSION });
  } catch (e) {
    log.error("replan.skill_rater_failed", {
      userId: user.id,
      error: e instanceof Error ? e.message : String(e),
    });
  }

  // Recompute score from fresh ratings. Mark prior live rows for this user
  // not-live (across all roles), then upsert by the unique (userId, roleId,
  // formulaVersion) key. Upsert keeps history audit-friendly without
  // duplicating rows.
  const ratings = await db.skillRating.findMany({
    where: { userId: user.id, roleId: role.id },
  });
  const scoreOut = computeScore(ratings, role);
  await db.employmentReadinessScore.updateMany({
    where: { userId: user.id, isLive: true },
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

  // Replan
  try {
    const studentSummary = answers
      .filter((a) => a.answer && !a.skipped)
      .slice(0, 12)
      .map((a) => `• ${a.questionText}: ${a.answer.slice(0, 120)}`)
      .join("\n");

    const monthsToPlacement = Math.max(6, (8 - (user.semester ?? 6)) * 6);

    const skillWeightsMap = (role.skillWeights as Record<string, number>) ?? {};
    const plannerSkills = ratings
      .map((r) => ({
        skill: r.skill,
        rating: r.rating,
        confidence: r.confidence,
        level: r.level as "NONE" | "EXPOSURE" | "APPLIED" | "SHIPPED",
        weight: skillWeightsMap[r.skill] ?? 0,
        gap: r.lastGap ?? "",
      }))
      .sort(
        (a, b) =>
          b.weight * (1 - b.rating * b.confidence) -
          a.weight * (1 - a.rating * a.confidence)
      );

    const portfolio = await db.portfolioEntry.findMany({
      where: { userId: user.id },
    });

    const milestones = await planMilestones({
      studentName: user.name,
      semester: user.semester ?? 6,
      branch: user.branch ?? "Engineering",
      targetRole: {
        slug: role.slug,
        displayName: role.displayName,
        expectedSkills: role.expectedSkills,
      },
      monthsToPlacement,
      currentScore: scoreOut.score,
      targetScore: 70,
      portfolioCount: portfolio.length,
      studentSummary,
      ratedSkills: plannerSkills,
    });

    const today = new Date();
    for (const m of milestones) {
      const targetEnd = new Date(today);
      targetEnd.setMonth(targetEnd.getMonth() + m.endMonthOffset);
      const totalQuestsForM = m.subMilestones.reduce(
        (s, sm) => s + sm.estimatedQuests,
        0
      );
      const created = await db.studentMilestone.create({
        data: {
          userId: user.id,
          milestoneNumber: m.milestoneNumber,
          name: m.name,
          status: m.milestoneNumber === 1 ? "ACTIVE" : "LOCKED",
          startedAt: m.milestoneNumber === 1 ? new Date() : null,
          targetEndDate: targetEnd,
          scoreAtStart: m.scoreFrom,
          subQuestsTotal: totalQuestsForM,
          subQuestsDone: 0,
          meta: {
            plannerVersion: PLANNER_VERSION,
            startMonthOffset: m.startMonthOffset,
            endMonthOffset: m.endMonthOffset,
            scoreTo: m.scoreTo,
            subMilestones: m.subMilestones,
            whyThisMatters: m.whyThisMatters,
          },
        },
      });

      if (m.milestoneNumber === 1) {
        const quests = await generateQuests({
          studentName: user.name,
          targetRoleDisplayName: role.displayName,
          targetRoleSlug: role.slug,
          roleExpectedSkills: role.expectedSkills,
          milestone: {
            number: m.milestoneNumber,
            name: m.name,
            scoreFrom: m.scoreFrom,
            scoreTo: m.scoreTo,
            subMilestones: m.subMilestones,
          },
          ratedSkills: plannerSkills.map((s) => ({
            skill: s.skill,
            rating: s.rating,
            level: s.level,
            weight: s.weight,
            gap: s.gap,
          })),
        });
        await db.quest.createMany({
          data: quests.map((q) => ({
            userId: user.id,
            milestoneId: created.id,
            subMilestone: q.subMilestone,
            subMilestoneNumber: q.subMilestoneNumber,
            orderInMilestone: q.orderInMilestone,
            title: q.title,
            description: q.description,
            whatYouLearn: q.whatYouLearn,
            inputs: q.inputs as never,
            reflectionPrompt: q.reflectionPrompt,
            estimatedMinutes: q.estimatedMinutes,
            difficulty: q.difficulty,
            scoreImpact: q.scoreImpact,
            rewardPoints: q.rewardPoints,
            targetedSkills: (q.targetedSkills ?? []).filter((s) =>
              role.expectedSkills.includes(s)
            ),
            status: "AVAILABLE",
            generatorVersion: QUEST_GEN_VERSION,
            generatorContext: {
              role: role.slug,
              milestone: m.milestoneNumber,
            },
          })),
        });
      }
    }
    log.info("replan.ok", { userId: user.id, formulaVersion: FORMULA_VERSION });
  } catch (e) {
    log.error("replan.failed", {
      userId: user.id,
      error: e instanceof Error ? e.message : String(e),
    });
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : String(e) },
      { status: 500 }
    );
  }

  // Redirect back to the dashboard
  return NextResponse.redirect(
    new URL(
      `/${user.id}/workspace/${(await getOwnWorkspace(user.id))}/dashboard`,
      process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
    ),
    303
  );
}

async function getOwnWorkspace(userId: string): Promise<string> {
  const member = await db.workspaceMember.findFirst({
    where: { userId },
    orderBy: { createdAt: "asc" },
    select: { workspaceId: true },
  });
  return member?.workspaceId ?? "";
}
