import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUserServer } from "@/lib/get-current-user";
import { db } from "@/lib/db";
import { pickTodaysQuest } from "@/lib/sunstone/quest-select";
import SkillLadderCard, {
  SkillLadderSkeleton,
} from "./_components/SkillLadderCard";

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ userId: string; workspaceId: string }>;
}) {
  const { userId, workspaceId } = await params;
  const user = await getCurrentUserServer();
  const base = `/${userId}/workspace/${workspaceId}/dashboard`;

  if (!user.questionnaireCompleted) {
    redirect(`${base}/onboarding`);
  }

  // Fast core queries — needed for the page header + main cards. Parallel.
  const [portfolio, milestones, liveScore, todaysQuest] = await Promise.all([
    db.portfolioEntry.findMany({
      where: { userId: user.id, hidden: false },
      orderBy: { createdAt: "desc" },
    }),
    db.studentMilestone.findMany({
      where: { userId: user.id },
      orderBy: { milestoneNumber: "asc" },
    }),
    db.employmentReadinessScore.findFirst({
      where: { userId: user.id, isLive: true },
      include: { role: true },
      orderBy: { computedAt: "desc" },
    }),
    pickTodaysQuest(user.id),
  ]);

  if (milestones.length === 0) {
    return <NoPlan />;
  }

  const currentMilestone =
    milestones.find((m) => m.status === "ACTIVE") ?? milestones[0];
  const milestoneMeta = (currentMilestone.meta ?? {}) as {
    startMonthOffset?: number;
    endMonthOffset?: number;
    scoreTo?: number | null;
    subMilestones?: Array<{
      name: string;
      taskThemes: string[];
      estimatedQuests: number;
    }>;
  };

  const score = liveScore?.score ?? 31;
  const targetEnd = currentMilestone.targetEndDate;
  const dayCount =
    Math.floor(
      (Date.now() -
        new Date(currentMilestone.startedAt ?? Date.now()).getTime()) /
        86_400_000
    ) + 1;
  const totalDays =
    milestoneMeta.endMonthOffset != null &&
    milestoneMeta.startMonthOffset != null
      ? (milestoneMeta.endMonthOffset - milestoneMeta.startMonthOffset) * 30
      : 90;
  const today = new Date();
  const dateStr = today.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });

  const periodLabel = formatPeriod(
    currentMilestone.startedAt ?? new Date(),
    targetEnd
  );
  const roleLabel =
    liveScore?.role?.displayName ?? user.targetRoles?.[0] ?? "—";
  const peerVerified = portfolio.filter((p) => p.peerVerified).length;
  const progress =
    currentMilestone.subQuestsTotal > 0
      ? Math.round(
          (currentMilestone.subQuestsDone / currentMilestone.subQuestsTotal) *
            100
        )
      : 0;
  const roleSkillWeights =
    (liveScore?.role?.skillWeights as Record<string, number>) ?? {};

  return (
    <main className="mx-auto max-w-[1200px] px-10 py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-5xl font-bold uppercase tracking-tight text-zinc-900">
            Milestone {currentMilestone.milestoneNumber}
          </h1>
          <p className="mt-2 text-sm text-zinc-500">
            {currentMilestone.name} · {dateStr} · Day {dayCount} of {totalDays}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <FilterPill>Period: {periodLabel}</FilterPill>
          <FilterPill>Role: {roleLabel}</FilterPill>
          <FilterPill>Stage: Sem {user.semester ?? "—"}</FilterPill>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card>
          <Eyebrow>Score</Eyebrow>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-7xl font-semibold text-zinc-900">{score}</span>
            <span className="text-xl font-medium text-zinc-400">/ 100</span>
          </div>
          <p className="mt-3 text-sm text-zinc-500">
            {roleLabel} · cohort baseline
          </p>
          <div className="mt-6 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
            <div
              className="h-full bg-[#2D5BFF]"
              style={{ width: `${score}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-zinc-500">Target by Sem 7: 70 +</p>
        </Card>

        <Card>
          <Eyebrow>Portfolio</Eyebrow>
          <div className="mt-4 flex items-baseline gap-6">
            <div>
              <p className="text-7xl font-semibold text-zinc-900">
                {portfolio.length}
              </p>
              <p className="mt-1 text-xs text-zinc-500">Items captured</p>
            </div>
            <div>
              <p className="text-4xl font-semibold text-zinc-900">
                {peerVerified}
              </p>
              <p className="mt-1 text-xs text-zinc-500">Peer verified</p>
            </div>
          </div>
          <Link
            href={`${base}/portfolio`}
            className="mt-6 inline-block text-sm font-medium text-[#2D5BFF] hover:underline"
            prefetch
          >
            View portfolio →
          </Link>
        </Card>

        <Card className="border-2 border-[#2D5BFF]/15 bg-white">
          {todaysQuest ? (
            <>
              <p className="text-[11px] font-semibold uppercase tracking-[1px] text-[#2D5BFF]">
                Today · {todaysQuest.estimatedMinutes} min ·{" "}
                {todaysQuest.difficulty.toLowerCase()}
              </p>
              <h3 className="mt-3 text-2xl font-semibold leading-snug tracking-tight text-zinc-900">
                {todaysQuest.title}
              </h3>
              <p className="mt-3 text-[13px] leading-relaxed text-zinc-600">
                {todaysQuest.description}
              </p>
              <Link
                href={`${base}/today`}
                prefetch
                className="mt-6 flex h-12 w-full items-center justify-center rounded-full bg-[#2D5BFF] text-sm font-semibold text-white hover:bg-[#1E47D9]"
              >
                Start task →
              </Link>
              <p className="mt-3 text-[11px] text-zinc-500">
                Milestone {currentMilestone.milestoneNumber} ·{" "}
                {currentMilestone.subQuestsDone} of{" "}
                {currentMilestone.subQuestsTotal} done · {progress}%
              </p>
            </>
          ) : (
            <>
              <p className="text-[11px] font-semibold uppercase tracking-[1px] text-zinc-500">
                Today
              </p>
              <h3 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-900">
                No quest available
              </h3>
              <p className="mt-3 text-sm text-zinc-600">
                You've cleared everything queued for this milestone — wait for
                the next batch.
              </p>
            </>
          )}
        </Card>
      </div>

      {/* Skill Ladder streams independently — page paints without waiting */}
      {liveScore?.role && (
        <Suspense fallback={<SkillLadderSkeleton />}>
          <SkillLadderCard
            userId={user.id}
            roleId={liveScore.role.id}
            roleLabel={roleLabel}
            skillWeights={roleSkillWeights}
          />
        </Suspense>
      )}

      {milestoneMeta.subMilestones &&
        milestoneMeta.subMilestones.length > 0 && (
          <Card className="mt-6">
            <Eyebrow>Sub-milestones in this phase</Eyebrow>
            <ul className="mt-5 space-y-3">
              {milestoneMeta.subMilestones.map((sm, i) => (
                <li key={i} className="flex items-start gap-4">
                  <span className="mt-1 inline-block min-w-[44px] font-mono text-[12px] text-zinc-500">
                    {currentMilestone.milestoneNumber}.{i + 1}
                  </span>
                  <div className="flex-1">
                    <p className="text-[15px] font-medium text-zinc-900">
                      {sm.name}
                    </p>
                    <p className="text-[12px] text-zinc-500">
                      {sm.taskThemes.join(" · ")} · {sm.estimatedQuests} quests
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        )}

      <div className="mt-12 flex flex-col items-center gap-3 text-center text-xs text-zinc-400">
        <p>
          Plan generated by Sunstone&apos;s Milestone Planner · Quests by Quest
          Generation Model · Score by P3 Score Engine (formula{" "}
          {liveScore?.formulaVersion ?? "v1"})
        </p>
        <form action="/api/sunstone/replan" method="POST">
          <button
            type="submit"
            className="rounded-full border border-zinc-200 px-4 py-1.5 text-[11px] font-medium text-zinc-500 transition hover:border-[#2D5BFF]/40 hover:text-[#2D5BFF]"
          >
            Regenerate plan + quests
          </button>
        </form>
      </div>
    </main>
  );
}

function NoPlan() {
  return (
    <main className="mx-auto max-w-[900px] px-10 py-16">
      <p className="text-[11px] font-semibold uppercase tracking-[1.5px] text-[#C75024]">
        Plan not generated yet
      </p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-zinc-900">
        We couldn&apos;t generate your plan during onboarding.
      </h1>
      <p className="mt-4 max-w-xl text-zinc-600">
        The planner ran into an issue. Run it again — it&apos;ll use the
        answers you already gave.
      </p>
      <form action="/api/sunstone/replan" method="POST" className="mt-8">
        <button
          type="submit"
          className="h-12 rounded-full bg-[#2D5BFF] px-7 text-sm font-semibold text-white hover:bg-[#1E47D9]"
        >
          Regenerate plan →
        </button>
      </form>
    </main>
  );
}

function formatPeriod(start: Date, end: Date): string {
  const fmt = (d: Date) =>
    d.toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
  return `${fmt(start)} – ${fmt(end)}`;
}

function FilterPill({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-zinc-100 px-4 py-2 text-xs font-medium text-zinc-700">
      {children}
    </span>
  );
}

function Card({
  className = "",
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={`rounded-3xl bg-[#F5F5F5] p-8 ${className}`}>
      {children}
    </section>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[11px] font-semibold uppercase tracking-[1px] text-zinc-500">
      {children}
    </p>
  );
}
