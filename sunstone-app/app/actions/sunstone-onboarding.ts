"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCurrentUserServer } from "@/lib/get-current-user";
import { log } from "@/lib/logger";
import { TOTAL_STEPS } from "@/lib/sunstone/questionnaire";
import { computeScore, FORMULA_VERSION } from "@/lib/sunstone/score-engine";
import {
  planMilestones,
  PLANNER_VERSION,
  type PlannedMilestone,
} from "@/lib/sunstone/milestone-planner";
import { generateQuests, QUEST_GEN_VERSION } from "@/lib/sunstone/quest-gen";
import {
  rateSkillsFromQuestionnaire,
  RATER_VERSION,
} from "@/lib/sunstone/skill-rater";
import { recomputeAllSkillsForRole } from "@/lib/sunstone/skill-recompute";
import { resolveTargetRole } from "@/lib/sunstone/role-resolver";
import { prettyAnswer } from "@/lib/sunstone/pretty-answer";

/**
 * Step A.2 — confirm SSO-prefilled info (name, college, sem, branch).
 * Lets Karan correct anything before the rest of onboarding.
 */
export async function confirmProfile(input: {
  name: string;
  branch: string;
  campusId?: string;
  semester: number;
  enrollmentYear: number;
  expectedGradYear: number;
}) {
  const user = await getCurrentUserServer();
  const updated = await db.user.update({
    where: { id: user.id },
    data: {
      name: input.name,
      branch: input.branch,
      campusId: input.campusId ?? null,
      semester: input.semester,
      enrollmentYear: input.enrollmentYear,
      expectedGradYear: input.expectedGradYear,
    },
  });
  log.info("onboarding.confirm_profile", { userId: user.id });
  revalidatePath("/[userId]/workspace/[workspaceId]", "layout");
  return { ok: true, user: updated };
}

/**
 * Step A.3 — record explicit DPDP consent before the questionnaire kicks off.
 */
export async function captureInitialConsent() {
  const user = await getCurrentUserServer();
  await db.consent.upsert({
    where: { userId_type: { userId: user.id, type: "ANALYTICS_TRACKING" } },
    update: { state: "GRANTED", grantedAt: new Date() },
    create: { userId: user.id, type: "ANALYTICS_TRACKING", state: "GRANTED" },
  });
  await db.consent.upsert({
    where: { userId_type: { userId: user.id, type: "PEER_VERIFICATION" } },
    update: { state: "GRANTED", grantedAt: new Date() },
    create: { userId: user.id, type: "PEER_VERIFICATION", state: "GRANTED" },
  });
  await db.auditLog.create({
    data: {
      event: "CONSENT_GRANTED",
      actorId: user.id,
      subjectId: user.id,
      resourceType: "Consent",
      fields: ["ANALYTICS_TRACKING", "PEER_VERIFICATION"],
      reason: "Initial onboarding consent",
    },
  });
  log.info("onboarding.consent_captured", { userId: user.id });
  return { ok: true };
}

/**
 * Step A.4–A.19 — save one questionnaire answer. Kept for legacy callers /
 * survival storage. New flow uses `saveQuestionnaireBatch` instead.
 */
export async function saveQuestionnaireAnswer(input: {
  questionId: string;
  questionText: string;
  phase: number; // 1..5
  answer: string;
  metadata?: Record<string, unknown>;
  skipped?: boolean;
  voiceInput?: boolean;
}) {
  const user = await getCurrentUserServer();
  const saved = await db.questionnaireAnswer.upsert({
    where: { userId_questionId: { userId: user.id, questionId: input.questionId } },
    update: {
      answer: input.answer,
      metadata: input.metadata as never,
      skipped: input.skipped ?? false,
      voiceInput: input.voiceInput ?? false,
      answeredAt: new Date(),
    },
    create: {
      userId: user.id,
      questionId: input.questionId,
      questionText: input.questionText,
      phase: input.phase,
      answer: input.answer,
      metadata: input.metadata as never,
      skipped: input.skipped ?? false,
      voiceInput: input.voiceInput ?? false,
    },
  });
  return { ok: true, id: saved.id };
}

/**
 * Batched save — all questionnaire answers in one transaction.
 * Called by the Processing screen after the student finishes Q16.
 * Drops per-step latency from ~5-6s × 16 to one ~2s call at the end.
 */
export async function saveQuestionnaireBatch(
  answers: Array<{
    questionId: string;
    questionText: string;
    phase: number;
    answer: string;
    skipped?: boolean;
    voiceInput?: boolean;
  }>
) {
  const user = await getCurrentUserServer();

  await db.$transaction(
    answers.map((a) =>
      db.questionnaireAnswer.upsert({
        where: {
          userId_questionId: { userId: user.id, questionId: a.questionId },
        },
        update: {
          answer: a.answer,
          skipped: a.skipped ?? false,
          voiceInput: a.voiceInput ?? false,
          answeredAt: new Date(),
        },
        create: {
          userId: user.id,
          questionId: a.questionId,
          questionText: a.questionText,
          phase: a.phase,
          answer: a.answer,
          skipped: a.skipped ?? false,
          voiceInput: a.voiceInput ?? false,
        },
      })
    )
  );

  log.info("onboarding.batch_save", { userId: user.id, count: answers.length });
  return { ok: true, count: answers.length };
}

/**
 * Step A.20 — questionnaire complete. Mark user, parse answers into Smart
 * Portfolio (M1), trigger initial Score computation. Returns once enough is
 * persisted that the Processing screen can poll for progress.
 */
export async function completeQuestionnaire() {
  const user = await getCurrentUserServer();

  // Mark user as questionnaire-complete
  await db.user.update({
    where: { id: user.id },
    data: {
      questionnaireCompleted: true,
      questionnaireCompletedAt: new Date(),
      onboardingCompleted: true,
    },
  });

  // Pull all answers to seed Smart Portfolio + extract target roles.
  const answers = await db.questionnaireAnswer.findMany({
    where: { userId: user.id },
  });

  // Extract target roles (Q16 — "target_profession", chips_multi).
  const goalAnswer = answers.find((a) => a.questionId === "target_profession");
  const targetRoles = goalAnswer
    ? safeJsonArray(goalAnswer.answer)
    : [];

  await db.user.update({
    where: { id: user.id },
    data: { targetRoles },
  });

  // Seed Smart Portfolio: each non-empty answer becomes one entry. AI
  // post-processing would refine these; for V1 they go in raw, role-tagged
  // by the question's phase.
  const portfolioEntries = answers
    .filter((a) => !a.skipped && a.answer && a.answer.length > 0)
    .map((a) => ({
      userId: user.id,
      title: humanizeQuestionnaireAnswer(a),
      description: prettyAnswer(a.answer),
      source: "QUESTIONNAIRE" as const,
      roleTags: rolesForPhase(a.phase),
      skillTags: skillsForQuestion(a.questionId),
      timeBucket: timeBucketForPhase(a.phase),
      peerVerified: false,
      scoreContribution: 0.5, // baseline; recompute will overwrite
    }));

  if (portfolioEntries.length > 0) {
    await db.portfolioEntry.createMany({
      data: portfolioEntries,
      skipDuplicates: true,
    });
  }

  await db.activity.create({
    data: {
      type: "QUESTIONNAIRE_COMPLETED",
      description: `${answers.length} answers captured, ${portfolioEntries.length} portfolio items seeded.`,
      userId: user.id,
    },
  });

  // ── P3 Score Engine ──────────────────────────────────────────────────
  // Resolve target role with the fuzzy resolver (handles aliases like
  // "I want to explore and find out" → product-manager fallback).
  const resolved = await resolveTargetRole(targetRoles);
  const role = resolved?.role ?? null;
  if (resolved) {
    log.info("onboarding.role_resolved", {
      userId: user.id,
      slug: resolved.role.slug,
      matchType: resolved.matchType,
      pickedChip: resolved.pickedChip,
    });
  }

  let initialScore = 31;
  let ratedSkills: Awaited<ReturnType<typeof rateSkillsFromQuestionnaire>> = [];
  if (role) {
    // ── Skill Rater (LLM, role-dynamic) ────────────────────────────────
    try {
      ratedSkills = await rateSkillsFromQuestionnaire({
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

      // Persist one SkillEvent per rated skill (source = QUESTIONNAIRE)
      await db.skillEvent.createMany({
        data: ratedSkills.map((r) => ({
          userId: user.id,
          roleId: role.id,
          skill: r.skill,
          source: "QUESTIONNAIRE" as const,
          signal: r.rating,
          weight: r.confidence,
          evidence: r.evidence || null,
        })),
      });

      // Recompute SkillRating rows from those events
      await recomputeAllSkillsForRole(
        user.id,
        role.id,
        role.expectedSkills
      );
      log.info("onboarding.skills_rated", {
        userId: user.id,
        count: ratedSkills.length,
        raterVersion: RATER_VERSION,
      });
    } catch (e) {
      log.error("onboarding.skill_rater_failed", {
        userId: user.id,
        error: e instanceof Error ? e.message : String(e),
      });
      // Continue without ratings; score engine will return 0 for everything.
    }

    // ── Score Engine (formula, reads SkillRatings) ─────────────────────
    const ratings = await db.skillRating.findMany({
      where: { userId: user.id, roleId: role.id },
    });
    const scoreOut = computeScore(ratings, role);
    initialScore = scoreOut.score;
    // Upsert: unique on (userId, roleId, formulaVersion). Onboarding may be
    // re-entered (or replan invoked) without leaving stale rows.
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
    log.info("onboarding.score_seeded", {
      userId: user.id,
      score: scoreOut.score,
      formulaVersion: FORMULA_VERSION,
    });
  }

  // ── Milestone Planner + Quest Gen (LLM) ──────────────────────────────
  // Best-effort: if LLM fails, we still finish onboarding — dashboard will
  // show empty milestones and a "regenerate plan" CTA (future work).
  if (role) {
    try {
      const monthsToPlacement = Math.max(
        6,
        (8 - (user.semester ?? 6)) * 6
      );
      const studentSummary = answers
        .filter((a) => a.answer && !a.skipped)
        .slice(0, 12)
        .map((a) => `• ${a.questionText}: ${a.answer.slice(0, 120)}`)
        .join("\n");

      // Build planner-facing ratedSkills view (rating × weight, biggest gaps first)
      const skillWeightsMap =
        (role.skillWeights as Record<string, number>) ?? {};
      const ratingRows = await db.skillRating.findMany({
        where: { userId: user.id, roleId: role.id },
      });
      const plannerSkills = ratingRows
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
        currentScore: initialScore,
        targetScore: 70,
        portfolioCount: portfolioEntries.length,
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

        // Generate quests for milestone 1 only — others lazily generate when
        // the student unlocks them.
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

          log.info("onboarding.quests_generated", {
            userId: user.id,
            milestone: m.milestoneNumber,
            count: quests.length,
          });
        }
      }

      log.info("onboarding.milestones_planned", {
        userId: user.id,
        count: milestones.length,
      });
    } catch (err) {
      log.error("onboarding.plan_failed", {
        userId: user.id,
        error: err instanceof Error ? err.message : String(err),
      });
      // Swallow: questionnaire still considered complete. Dashboard will show
      // a regen-plan affordance in this case.
    }
  }

  log.info("onboarding.questionnaire_completed", {
    userId: user.id,
    answers: answers.length,
    portfolio: portfolioEntries.length,
    targetRoles,
  });

  revalidatePath("/[userId]/workspace/[workspaceId]", "layout");
  revalidatePath("/[userId]/workspace/[workspaceId]", "page");
  return { ok: true, answers: answers.length, portfolio: portfolioEntries.length };
}

// ── helpers ────────────────────────────────────────────────────────────

function safeJsonArray(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [String(parsed)];
  } catch {
    return raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
}

function humanizeQuestionnaireAnswer(a: {
  questionText: string;
  answer: string;
}): string {
  const pretty = prettyAnswer(a.answer);
  const truncated = pretty.length > 80 ? pretty.slice(0, 80) + "…" : pretty;
  return `${a.questionText.replace(/\?$/, "")}: ${truncated}`;
}

function rolesForPhase(phase: number): string[] {
  // Phase 1–3 are general signal across all roles; phase 4 is skills-driven.
  if (phase === 4) return ["data-analyst", "software-engineer", "business-analyst"];
  return ["general"];
}

function skillsForQuestion(questionId: string): string[] {
  const map: Record<string, string[]> = {
    school_known_for: ["leadership", "extracurricular"],
    school_prizes: ["academic_strength", "competition"],
    school_leadership: ["leadership"],
    entrance_exams: ["academic_strength"],
    outside_academics_11_12: ["extracurricular", "soft_skills"],
    subject_enjoyed: ["domain_interest"],
    walk_through_project: ["problem_solving", "execution"],
    internship: ["work_experience"],
    club_society: ["leadership", "extracurricular"],
    tools_used: ["technical_tools"],
    certifications: ["self_learning"],
    ai_tools: ["ai_fluency"],
    languages: ["communication"],
  };
  return map[questionId] ?? [];
}

function timeBucketForPhase(phase: number): string {
  switch (phase) {
    case 1:
      return "school";
    case 2:
      return "11_12";
    case 3:
      return "college";
    case 4:
      return "current_skills";
    case 5:
      return "future_goal";
    default:
      return "unknown";
  }
}

