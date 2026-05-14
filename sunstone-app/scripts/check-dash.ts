import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
const USER_ID = "62da80c5-d077-4054-98a3-7b239d6aac92";

async function main() {
  const user = await db.user.findUnique({ where: { id: USER_ID } });
  console.log("USER:", user?.name, "| Sem", user?.semester, "| target:", user?.targetRoles, "| Qcomplete:", user?.questionnaireCompleted);
  const score = await db.employmentReadinessScore.findFirst({
    where: { userId: USER_ID, isLive: true },
    include: { role: true },
  });
  console.log("\nSCORE:", score?.score, "/100 ·", score?.role.displayName, "· formula:", score?.formulaVersion);
  console.log("  evidence:", JSON.stringify(score?.topEvidence).slice(0, 200));
  console.log("  gaps:", JSON.stringify(score?.gapList).slice(0, 300));

  const ratings = await db.skillRating.findMany({
    where: { userId: USER_ID, roleId: score?.roleId },
    orderBy: { rating: "desc" },
  });
  console.log("\nSKILL RATINGS:");
  for (const r of ratings) console.log(`  ${r.skill.padEnd(28)} ${r.rating.toFixed(2)} | conf ${r.confidence.toFixed(2)} | ${r.level}`);

  const milestones = await db.studentMilestone.findMany({
    where: { userId: USER_ID },
    orderBy: { milestoneNumber: "asc" },
    include: { quests: true },
  });
  console.log("\nMILESTONES:");
  for (const m of milestones) {
    console.log(`  M${m.milestoneNumber} ${m.name} | status=${m.status} | ${m.subQuestsDone}/${m.subQuestsTotal} | endsAt ${m.targetEndDate.toDateString()}`);
    for (const q of m.quests.slice(0, 5)) {
      console.log(`    • ${q.subMilestoneNumber} [${q.difficulty}] ${q.title}`);
      console.log(`       targets: ${q.targetedSkills.join(", ")} | status=${q.status}`);
    }
    if (m.quests.length > 5) console.log(`    … and ${m.quests.length - 5} more`);
  }

  await db.$disconnect();
}
main();
