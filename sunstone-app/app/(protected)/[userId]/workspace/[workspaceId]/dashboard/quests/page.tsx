import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUserServer } from "@/lib/get-current-user";
import { db } from "@/lib/db";

export default async function QuestsPage({
  params,
}: {
  params: Promise<{ userId: string; workspaceId: string }>;
}) {
  const { userId, workspaceId } = await params;
  const base = `/${userId}/workspace/${workspaceId}/dashboard`;
  const user = await getCurrentUserServer();
  if (!user.questionnaireCompleted) redirect(`${base}/onboarding`);

  const milestones = await db.studentMilestone.findMany({
    where: { userId: user.id },
    orderBy: { milestoneNumber: "asc" },
    include: {
      quests: {
        orderBy: { orderInMilestone: "asc" },
      },
    },
  });

  if (milestones.length === 0) {
    return (
      <main className="mx-auto max-w-[720px] px-8 py-16">
        <h1 className="text-3xl font-semibold text-zinc-900">
          No milestones yet.
        </h1>
        <p className="mt-3 text-zinc-600">
          Your plan hasn't generated. Go back to the dashboard to regenerate.
        </p>
        <Link
          href={base}
          className="mt-6 inline-block text-sm font-medium text-[#2D5BFF]"
        >
          ← Dashboard
        </Link>
      </main>
    );
  }

  const liveScore = await db.employmentReadinessScore.findFirst({
    where: { userId: user.id, isLive: true },
    orderBy: { computedAt: "desc" },
  });

  const current = milestones.find((m) => m.status === "ACTIVE") ?? milestones[0];
  const totalQuests = current.subQuestsTotal;
  const doneQuests = current.subQuestsDone;
  const progress = totalQuests > 0 ? Math.round((doneQuests / totalQuests) * 100) : 0;
  const subMilestones = Array.from(
    new Set(current.quests.map((q) => q.subMilestone))
  );

  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-10 border-b border-zinc-100 bg-white px-8 py-4">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between">
          <Link
            href={base}
            className="text-sm text-zinc-500 hover:text-zinc-900"
          >
            ← Back to dashboard
          </Link>
          <span className="text-xs font-medium text-zinc-500">
            Quests · Milestone {current.milestoneNumber}
          </span>
          <span className="w-32" />
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-8 py-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h1 className="text-5xl font-bold uppercase tracking-tight text-zinc-900">
            {current.name}
          </h1>
          <div className="text-sm text-zinc-500">
            {doneQuests} of {totalQuests} done · {progress}% · Score{" "}
            {liveScore?.score ?? "—"} → target{" "}
            {((current.meta as { scoreTo?: number | null })?.scoreTo) ?? "?"}
          </div>
        </div>

        <div className="mb-8 flex flex-wrap gap-2">
          <FilterChip active>All</FilterChip>
          {subMilestones.map((sm, i) => (
            <FilterChip key={sm}>{`${current.milestoneNumber}.${i + 1} ${sm}`}</FilterChip>
          ))}
        </div>

        {current.quests.length === 0 && (
          <section className="mb-4 rounded-3xl border border-[#C75024]/30 bg-[#FBE7DE]/30 p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[1px] text-[#C75024]">
              Quests not generated yet
            </p>
            <p className="mt-2 text-[14px] text-zinc-700">
              The milestone exists but the quest pack is missing — usually
              means quest gen hit a transient LLM error during onboarding.
            </p>
            <form action="/api/sunstone/replan" method="POST" className="mt-4">
              <button
                type="submit"
                className="h-10 rounded-full bg-[#2D5BFF] px-5 text-[13px] font-semibold text-white hover:bg-[#1E47D9]"
              >
                Regenerate plan + quests
              </button>
            </form>
          </section>
        )}

        <section className="rounded-3xl bg-[#F5F5F5] p-8">
          <p className="text-[11px] font-semibold uppercase tracking-[1px] text-zinc-500">
            All {totalQuests} sub-quests in this milestone
          </p>
          <ul className="mt-5 divide-y divide-zinc-200">
            {current.quests.map((q) => {
              const isCompleted = q.status === "COMPLETED";
              const isInProgress = q.status === "IN_PROGRESS";
              const isLocked = q.status === "LOCKED";
              return (
                <li
                  key={q.id}
                  className={`flex items-center gap-4 py-4 ${isLocked ? "opacity-50" : ""}`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                      isCompleted
                        ? "bg-[#2D5BFF]/20"
                        : isInProgress
                          ? "bg-[#2D5BFF]/10"
                          : "border-2 border-zinc-300"
                    }`}
                  >
                    {isInProgress && (
                      <span className="relative h-2 w-2">
                        <span className="absolute inset-0 animate-ping rounded-full bg-[#2D5BFF]/50" />
                        <span className="absolute inset-0 rounded-full bg-[#2D5BFF]" />
                      </span>
                    )}
                    {isCompleted && (
                      <span className="text-[10px] font-bold text-[#2D5BFF]">✓</span>
                    )}
                  </span>

                  <span className="w-16 shrink-0 font-mono text-[12px] text-zinc-500">
                    {q.subMilestoneNumber}
                  </span>

                  <div className="flex-1">
                    <p
                      className={`text-[14px] ${
                        isInProgress
                          ? "font-semibold text-zinc-900"
                          : "text-zinc-700"
                      }`}
                    >
                      {q.title}
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      {q.estimatedMinutes >= 60
                        ? `${Math.floor(q.estimatedMinutes / 60)}h ${q.estimatedMinutes % 60 || ""}m`
                        : `${q.estimatedMinutes} min`}{" "}
                      · {q.difficulty} · +{q.scoreImpact} Score · +
                      {q.rewardPoints} pts
                    </p>
                  </div>

                  {q.status === "AVAILABLE" && (
                    <Link
                      href={`${base}/today`}
                      className="rounded-full bg-[#2D5BFF] px-4 py-1.5 text-[12px] font-semibold text-white hover:bg-[#1E47D9]"
                    >
                      Start →
                    </Link>
                  )}
                  {isLocked && (
                    <span className="text-[11px] text-zinc-400">Locked</span>
                  )}
                  {isCompleted && (
                    <span className="text-[11px] text-[#2D5BFF]">Done</span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      </main>
    </div>
  );
}

function FilterChip({
  active,
  children,
}: {
  active?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      className={`rounded-full px-4 py-2 text-xs font-medium transition ${
        active
          ? "bg-zinc-900 text-white"
          : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
      }`}
    >
      {children}
    </button>
  );
}
