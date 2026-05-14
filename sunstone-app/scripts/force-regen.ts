/**
 * Force-regenerate Plan + Quests for a user. Calls the same code path as the
 * Replan API route, but bypasses HTTP/session — runs directly against DB+LLM.
 *
 * Usage: npx tsx scripts/force-regen.ts <email-or-userId>
 */
import { PrismaClient } from "@prisma/client";
import {
  planMilestones,
  PLANNER_VERSION,
} from "../lib/sunstone/milestone-planner";
import { generateQuests, QUEST_GEN_VERSION } from "../lib/sunstone/quest-gen";
import { computeScore } from "../lib/sunstone/score-engine";
import { resolveTargetRole } from "../lib/sunstone/role-resolver";

const db = new PrismaClient();

async function main() {
  const arg = process.argv[2];
  if (!arg) {
    console.error("Usage: npx tsx scripts/force-regen.ts <email-or-userId>");
    process.exit(1);
  }
  const user = arg.includes("@")
    ? await db.user.findUnique({ where: { email: arg } })
    : await db.user.findUnique({ where: { id: arg } });
  if (!user) {
    console.error(`No user "${arg}"`);
    process.exit(2);
  }

  const resolved = await resolveTargetRole(user.targetRoles);
  const role = resolved?.role;
  if (!role) {
    console.error("No role resolvable");
    process.exit(3);
  }
  console.log(
    `→ User: ${user.name} (${user.email}) | Role: ${role.displayName} (${resolved!.matchType})`
  );

  // Wipe existing quests + milestones (keep SkillRatings & SkillEvents)
  const qDel = await db.quest.deleteMany({ where: { userId: user.id } });
  const mDel = await db.studentMilestone.deleteMany({
    where: { userId: user.id },
  });
  console.log(`✓ Wiped ${qDel.count} quests, ${mDel.count} milestones`);

  // Pull ratings, score
  const ratings = await db.skillRating.findMany({
    where: { userId: user.id, roleId: role.id },
  });
  const scoreOut = computeScore(ratings, role);
  console.log(`→ Current score (formula ${scoreOut.formulaVersion}): ${scoreOut.score}`);

  // Build planner-facing skills view
  const weights = (role.skillWeights as Record<string, number>) ?? {};
  const plannerSkills = ratings
    .map((r) => ({
      skill: r.skill,
      rating: r.rating,
      confidence: r.confidence,
      level: r.level as "NONE" | "EXPOSURE" | "APPLIED" | "SHIPPED",
      weight: weights[r.skill] ?? 0,
      gap: r.lastGap ?? "",
    }))
    .sort(
      (a, b) =>
        b.weight * (1 - b.rating * b.confidence) -
        a.weight * (1 - a.rating * a.confidence)
    );

  const answers = await db.questionnaireAnswer.findMany({
    where: { userId: user.id },
  });
  const studentSummary = answers
    .filter((a) => a.answer && !a.skipped)
    .slice(0, 12)
    .map((a) => `• ${a.questionText}: ${a.answer.slice(0, 120)}`)
    .join("\n");

  const monthsToPlacement = Math.max(6, (8 - (user.semester ?? 6)) * 6);

  console.log("→ Calling milestone planner LLM…");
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
    portfolioCount: 15,
    studentSummary,
    ratedSkills: plannerSkills,
  });
  console.log(`✓ Planner returned ${milestones.length} milestones`);

  const today = new Date();
  for (const m of milestones) {
    const targetEnd = new Date(today);
    targetEnd.setMonth(targetEnd.getMonth() + m.endMonthOffset);
    const total = m.subMilestones.reduce((s, sm) => s + sm.estimatedQuests, 0);
    const created = await db.studentMilestone.create({
      data: {
        userId: user.id,
        milestoneNumber: m.milestoneNumber,
        name: m.name,
        status: m.milestoneNumber === 1 ? "ACTIVE" : "LOCKED",
        startedAt: m.milestoneNumber === 1 ? new Date() : null,
        targetEndDate: targetEnd,
        scoreAtStart: m.scoreFrom,
        subQuestsTotal: total,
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
    console.log(`  • M${m.milestoneNumber}: ${m.name} (${total} quests target)`);

    if (m.milestoneNumber === 1) {
      console.log("    → Calling quest gen LLM…");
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
          generatorContext: { role: role.slug, milestone: m.milestoneNumber },
        })),
      });
      console.log(`    ✓ ${quests.length} quests created for M1`);
      for (const q of quests.slice(0, 5)) {
        console.log(`       - [${q.difficulty}] ${q.title}`);
      }
    }
  }
  await db.$disconnect();
}

main().catch((e) => {
  console.error("FAILED:", e);
  process.exit(1);
});
