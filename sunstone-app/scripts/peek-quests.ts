import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
async function main() {
  const quests = await db.quest.findMany({
    where: { userId: "62da80c5-d077-4054-98a3-7b239d6aac92" },
    orderBy: { orderInMilestone: "asc" },
    take: 6,
  });
  for (const q of quests) {
    console.log(`\n━━ ${q.title} [${q.difficulty}] ━━`);
    console.log(`Desc: ${q.description}`);
    console.log(`Inputs: ${JSON.stringify(q.inputs)}`);
    console.log(`Reflection: ${q.reflectionPrompt}`);
  }
  await db.$disconnect();
}
main();
