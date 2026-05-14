/**
 * Re-recompute all SkillRatings + Score for one user against current
 * formula constants. Useful after tuning skill-recompute or score-engine.
 *
 * Usage: npx tsx scripts/recompute-user.ts <email-or-userId>
 */
import { PrismaClient } from "@prisma/client";
import { recomputeSkillRating } from "../lib/sunstone/skill-recompute";
import { computeScore } from "../lib/sunstone/score-engine";

const db = new PrismaClient();

async function main() {
  const arg = process.argv[2];
  if (!arg) {
    console.error("Usage: npx tsx scripts/recompute-user.ts <email-or-userId>");
    process.exit(1);
  }
  const user = arg.includes("@")
    ? await db.user.findUnique({ where: { email: arg } })
    : await db.user.findUnique({ where: { id: arg } });
  if (!user) {
    console.error(`No user "${arg}"`);
    process.exit(2);
  }

  // Recompute each skill from its events
  const events = await db.skillEvent.findMany({ where: { userId: user.id } });
  const byRoleSkill = new Map<string, Set<string>>();
  for (const e of events) {
    const key = e.roleId;
    if (!byRoleSkill.has(key)) byRoleSkill.set(key, new Set());
    byRoleSkill.get(key)!.add(e.skill);
  }
  for (const [roleId, skills] of byRoleSkill) {
    for (const skill of skills) {
      await recomputeSkillRating(user.id, roleId, skill);
    }
    console.log(`✓ Recomputed ${skills.size} skills for role ${roleId}`);
  }

  // Recompute score per role
  for (const roleId of byRoleSkill.keys()) {
    const role = await db.roleTaxonomy.findUnique({ where: { id: roleId } });
    if (!role) continue;
    const ratings = await db.skillRating.findMany({
      where: { userId: user.id, roleId },
    });
    const out = computeScore(ratings, role);
    await db.employmentReadinessScore.upsert({
      where: {
        userId_roleId_formulaVersion: {
          userId: user.id,
          roleId,
          formulaVersion: out.formulaVersion,
        },
      },
      update: {
        score: out.score,
        confidenceMin: out.confidenceMin,
        confidenceMax: out.confidenceMax,
        topEvidence: out.topEvidence,
        gapList: out.gapList,
        isLive: true,
        computedAt: new Date(),
      },
      create: {
        userId: user.id,
        roleId,
        score: out.score,
        confidenceMin: out.confidenceMin,
        confidenceMax: out.confidenceMax,
        formulaVersion: out.formulaVersion,
        topEvidence: out.topEvidence,
        gapList: out.gapList,
        isLive: true,
      },
    });
    console.log(`✓ Score for ${role.displayName}: ${out.score}/100 (band ${out.confidenceMin}-${out.confidenceMax})`);
  }

  // Show new ratings table
  const ratings = await db.skillRating.findMany({
    where: { userId: user.id },
    orderBy: { rating: "desc" },
  });
  console.log("\nNew SkillRatings:");
  for (const r of ratings) {
    console.log(`  ${r.skill.padEnd(28)} ${r.rating.toFixed(2)} | conf ${r.confidence.toFixed(2)} | ${r.level}`);
  }
  await db.$disconnect();
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
