/**
 * Wipe all Sunstone data for a single user — full reset for clean re-test.
 *
 * Usage:  npx tsx scripts/reset-user.ts <email-or-userId>
 *
 * Deletes (in this order — children before parents):
 *   - Quest, SkillEvent, SkillRating, EmploymentReadinessScore,
 *     StudentMilestone, PortfolioEntry, QuestionnaireAnswer, Consent,
 *     Activity, WorkspaceMember (owned by this user only), Workspace
 *     (where ownerId = this user), then the User row itself.
 *
 * Cascades handle most of these via onDelete:Cascade in the schema, but we
 * are explicit so the script is readable and survives schema changes.
 *
 * Does NOT delete the Supabase auth user — sign back in with same email and
 * a fresh Prisma User row will be created on next page load.
 */
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {
  const arg = process.argv[2];
  if (!arg) {
    console.error("Usage: npx tsx scripts/reset-user.ts <email-or-userId>");
    process.exit(1);
  }

  const user = arg.includes("@")
    ? await db.user.findUnique({ where: { email: arg } })
    : await db.user.findUnique({ where: { id: arg } });

  if (!user) {
    console.error(`No user found for "${arg}"`);
    process.exit(2);
  }
  console.log(`→ Found user ${user.id} (${user.email}, ${user.name})`);

  const counts = {
    quests: await db.quest.deleteMany({ where: { userId: user.id } }),
    skillEvents: await db.skillEvent.deleteMany({ where: { userId: user.id } }),
    skillRatings: await db.skillRating.deleteMany({ where: { userId: user.id } }),
    scores: await db.employmentReadinessScore.deleteMany({
      where: { userId: user.id },
    }),
    milestones: await db.studentMilestone.deleteMany({
      where: { userId: user.id },
    }),
    portfolio: await db.portfolioEntry.deleteMany({
      where: { userId: user.id },
    }),
    answers: await db.questionnaireAnswer.deleteMany({
      where: { userId: user.id },
    }),
    consents: await db.consent.deleteMany({ where: { userId: user.id } }),
    activities: await db.activity.deleteMany({ where: { userId: user.id } }),
    workspaceMembers: await db.workspaceMember.deleteMany({
      where: { userId: user.id },
    }),
    ownedWorkspaces: await db.workspace.deleteMany({
      where: { ownerId: user.id },
    }),
  };

  for (const [k, v] of Object.entries(counts)) {
    console.log(`  • ${k}: ${v.count}`);
  }

  // Finally delete the User row itself
  await db.user.delete({ where: { id: user.id } });
  console.log(`✓ Deleted User ${user.id}`);
  console.log(
    `\nSign back in with the same email and a fresh User row will be created on first page load.`
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
