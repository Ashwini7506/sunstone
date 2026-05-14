import { db } from "@/lib/db";

/**
 * Skill Ladder — async server component. Renders when its DB query resolves.
 * Wrapped in <Suspense> from the dashboard page so the rest of the dashboard
 * doesn't wait on it.
 */
export default async function SkillLadderCard({
  userId,
  roleId,
  roleLabel,
  skillWeights,
}: {
  userId: string;
  roleId: string;
  roleLabel: string;
  skillWeights: Record<string, number>;
}) {
  const ratings = await db.skillRating.findMany({
    where: { userId, roleId },
    orderBy: { rating: "asc" },
  });
  if (ratings.length === 0) return null;

  return (
    <section className="mt-6 rounded-3xl bg-[#F5F5F5] p-8">
      <div className="flex items-end justify-between">
        <p className="text-[11px] font-semibold uppercase tracking-[1px] text-zinc-500">
          Skill ladder · {roleLabel}
        </p>
        <span className="text-[11px] text-zinc-500">
          NONE → EXPOSURE → APPLIED → SHIPPED
        </span>
      </div>
      <ul className="mt-5 space-y-3">
        {ratings.map((r) => {
          const weight = skillWeights[r.skill] ?? 0;
          const levelPct =
            r.level === "SHIPPED"
              ? 100
              : r.level === "APPLIED"
                ? 75
                : r.level === "EXPOSURE"
                  ? 50
                  : 20;
          return (
            <li key={r.id} className="flex items-center gap-4">
              <span className="w-44 shrink-0 text-[13px] text-zinc-700">
                {prettySkill(r.skill)}
                <span className="ml-1 text-[10px] text-zinc-400">
                  ({Math.round(weight * 100)}%)
                </span>
              </span>
              <div className="flex flex-1 items-center gap-3">
                <div className="relative h-2.5 flex-1 overflow-hidden rounded-full bg-zinc-100">
                  <div
                    className="absolute inset-y-0 left-0 bg-[#2D5BFF]"
                    style={{ width: `${levelPct}%` }}
                  />
                  <div
                    className="absolute inset-y-0 left-0 bg-[#2D5BFF]/30"
                    style={{ width: `${Math.round(r.rating * 100)}%` }}
                  />
                </div>
                <span className="w-20 shrink-0 text-right text-[11px] font-medium text-zinc-600">
                  {r.level}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-[11px] text-zinc-500">
        Light bar = current rating · solid bar = current level threshold.
        Completing quests moves the rating; passing level threshold +
        confidence advances the level.
      </p>
    </section>
  );
}

function prettySkill(slug: string): string {
  return slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function SkillLadderSkeleton() {
  return (
    <div className="mt-6 rounded-3xl bg-[#F5F5F5] p-8 animate-pulse">
      <div className="h-3 w-40 rounded bg-zinc-200" />
      <div className="mt-6 space-y-3">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-center gap-4">
            <div className="h-3 w-32 rounded bg-zinc-200" />
            <div className="h-2.5 flex-1 rounded-full bg-zinc-200" />
            <div className="h-3 w-16 rounded bg-zinc-200" />
          </div>
        ))}
      </div>
    </div>
  );
}
