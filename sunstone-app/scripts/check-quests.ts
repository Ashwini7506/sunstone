import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
async function main() {
  const userId = "62da80c5-d077-4054-98a3-7b239d6aac92";
  const quests = await db.quest.findMany({ where: { userId }, orderBy: { orderInMilestone: "asc" } });
  console.log("Total quests:", quests.length);
  for (const q of quests.slice(0, 20)) {
    console.log(`  ${q.subMilestoneNumber} [${q.difficulty}] (${q.status}) ${q.title}`);
  }
  await db.$disconnect();
}
main();
