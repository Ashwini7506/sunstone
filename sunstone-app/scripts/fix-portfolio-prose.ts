/**
 * Rewrite existing PortfolioEntry rows whose description/title contain raw
 * JSON from questionnaire answers, converting them to human-readable prose.
 *
 * Idempotent — running twice does nothing the second time.
 *
 * Usage:  npx tsx scripts/fix-portfolio-prose.ts [email-or-userId]
 *         (no arg = fix every user's QUESTIONNAIRE-sourced portfolio)
 */
import { PrismaClient } from "@prisma/client";
import { prettyAnswer } from "@/lib/sunstone/pretty-answer";

const db = new PrismaClient();

async function main() {
  const arg = process.argv[2];

  // Resolve scope
  let userIds: string[] | undefined;
  if (arg) {
    const u = arg.includes("@")
      ? await db.user.findUnique({ where: { email: arg } })
      : await db.user.findUnique({ where: { id: arg } });
    if (!u) {
      console.error(`No user "${arg}"`);
      process.exit(1);
    }
    userIds = [u.id];
  }

  const where = {
    source: "QUESTIONNAIRE" as const,
    ...(userIds ? { userId: { in: userIds } } : {}),
  };
  const entries = await db.portfolioEntry.findMany({ where });
  console.log(`→ Found ${entries.length} questionnaire entries to inspect`);

  let updated = 0;
  for (const e of entries) {
    const oldDesc = e.description ?? "";
    // Re-pretty only if description is recognisably raw JSON (starts with { or [)
    const trimmed = oldDesc.trim();
    if (!trimmed.startsWith("{") && !trimmed.startsWith("[")) continue;
    const newDesc = prettyAnswer(oldDesc);
    if (newDesc === oldDesc) continue;

    // Rebuild title from the colon-separated question + new description
    const questionPart = e.title.split(":")[0]?.trim();
    const truncatedDesc =
      newDesc.length > 80 ? newDesc.slice(0, 80) + "…" : newDesc;
    const newTitle = questionPart
      ? `${questionPart}: ${truncatedDesc}`
      : e.title;

    await db.portfolioEntry.update({
      where: { id: e.id },
      data: { title: newTitle, description: newDesc },
    });
    updated++;
  }
  console.log(`✓ Updated ${updated} entries`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
