import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUserServer } from "@/lib/get-current-user";
import { db } from "@/lib/db";

const ROLE_LABELS: Record<string, string> = {
  "Software Engineer": "Software Engineer",
  "Data Analyst": "Data Analyst",
  "Data Engineer": "Data Engineer",
  "Data Scientist": "Data Scientist",
  "Product Manager": "Product Manager",
  "UX / Product Designer": "UX Designer",
  "Business Analyst": "Business Analyst",
  Consulting: "Consultant",
};

export default async function PlanRevealPage({
  params,
}: {
  params: Promise<{ userId: string; workspaceId: string }>;
}) {
  const { userId, workspaceId } = await params;
  const base = `/${userId}/workspace/${workspaceId}/dashboard`;
  const user = await getCurrentUserServer();
  if (!user.questionnaireCompleted) redirect(`${base}/onboarding`);

  const [portfolio, scores] = await Promise.all([
    db.portfolioEntry.findMany({ where: { userId: user.id } }),
    db.employmentReadinessScore.findMany({
      where: { userId: user.id, isLive: true },
      include: { role: true },
    }),
  ]);

  const targetRoles = user.targetRoles ?? [];
  const primaryTarget = targetRoles[0] ?? "Data Analyst";
  const displayTarget = ROLE_LABELS[primaryTarget] ?? primaryTarget;

  // V1 rough score — until P3 Score Engine wires in
  const rawCount = portfolio.length;
  const initialScore = Math.min(
    35,
    Math.round(8 + rawCount * 1.8 + (user.cgpa ?? 7) * 1.5)
  );
  const existingScore = scores[0]?.score ?? initialScore;

  const relevantCount = portfolio.filter((p) =>
    p.roleTags.some((t) =>
      ["data-analyst", "general"].includes(t)
    )
  ).length;
  const generalCount = portfolio.length - relevantCount;

  const milestones = [
    {
      number: "01",
      title: "Resume Building",
      window: "Mar — Jul",
      tasks: "18 sub-quests · Excel · SQL · 1 real project · resume v1",
      scoreFrom: existingScore,
      scoreTo: 47,
      status: "next" as const,
    },
    {
      number: "02",
      title: "First Real Experience",
      window: "Jul — Nov",
      tasks: "1 internship + 2 projects",
      scoreFrom: 47,
      scoreTo: 60,
      status: "locked" as const,
    },
    {
      number: "03",
      title: "Specialisation + Visibility",
      window: "Nov — Apr",
      tasks: "Public credential + paid internships",
      scoreFrom: 60,
      scoreTo: 72,
      status: "locked" as const,
    },
    {
      number: "04",
      title: "Placement Season",
      window: "Apr — Oct",
      tasks: "30+ applications · mocks · placement",
      scoreFrom: 72,
      scoreTo: null,
      status: "locked" as const,
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-10 border-b border-zinc-100 bg-white/80 px-8 py-4 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-black text-xs font-semibold text-white">
            S
          </div>
          <span className="text-xs font-medium text-zinc-500">
            Plan reveal · {user.name?.split(" ")[0]} · Sem {user.semester}
          </span>
          <span className="w-9" />
        </div>
      </header>

      <main className="mx-auto max-w-[1080px] px-6 py-12">
        {/* Section 1 — Score hero */}
        <section className="mb-6 rounded-3xl bg-[#F5F5F5] p-12">
          <p className="text-[11px] font-semibold uppercase tracking-[1px] text-zinc-500">
            Where you stand today
          </p>
          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-[144px] font-semibold leading-none tracking-tight text-zinc-900">
              {existingScore}
            </span>
            <span className="text-5xl font-medium text-zinc-400">/ 100</span>
          </div>
          <p className="mt-4 text-[11px] font-semibold uppercase tracking-[1px] text-zinc-500">
            {displayTarget} · your chosen path
          </p>
          <div className="my-6 h-px bg-zinc-200" />
          <p className="max-w-2xl text-[17px] leading-relaxed text-zinc-700">
            Placed seniors at your college reached 70+ by Sem 7. You have{" "}
            <span className="font-medium text-zinc-900">
              {Math.max(0, (8 - (user.semester ?? 6)) * 6)} months
            </span>{" "}
            to close this gap.
          </p>
        </section>

        {/* Section 2 — Portfolio */}
        <section className="mb-6 rounded-3xl bg-[#F5F5F5] p-10">
          <p className="text-[11px] font-semibold uppercase tracking-[1px] text-zinc-500">
            Portfolio we built from your questionnaire
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-900">
            {portfolio.length} things to start with
          </h2>
          <p className="mt-2 text-[15px] text-zinc-600">
            {relevantCount} directly help for {displayTarget}.{" "}
            {generalCount} are general signal we'll use later.
          </p>
          <ul className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
            {portfolio.slice(0, 12).map((p) => (
              <li
                key={p.id}
                className="rounded-2xl bg-white px-4 py-3 text-[13px] text-zinc-700"
              >
                {p.title}
              </li>
            ))}
          </ul>
        </section>

        {/* Section 3 — Gap (rust) */}
        <section className="mb-6 rounded-3xl border-l-[4px] border-[#C75024] bg-[#FBE7DE]/40 p-10">
          <p className="text-[11px] font-semibold uppercase tracking-[1px] text-[#C75024]">
            The gap — what's missing
          </p>
          <h2 className="mt-3 text-[22px] font-semibold tracking-tight text-zinc-900">
            To match a Sem 7 placed senior in {displayTarget}, you need:
          </h2>
          <ul className="mt-5 space-y-2.5 text-[15px] text-zinc-700">
            <GapItem>
              SQL proficiency demonstrated on a real dataset
            </GapItem>
            <GapItem>1 paid or experiential internship before Sem 8</GapItem>
            <GapItem>2 shippable data projects with real-world data</GapItem>
            <GapItem>ATS-ready resume tailored per role</GapItem>
          </ul>
        </section>

        {/* Section 4 — Milestones */}
        <section className="mb-8 rounded-3xl bg-[#F5F5F5] p-10">
          <p className="text-[11px] font-semibold uppercase tracking-[1px] text-zinc-500">
            Your 18-month plan · 4 milestones
          </p>
          <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
            {milestones.map((m) => (
              <MilestoneCard key={m.number} {...m} />
            ))}
          </div>
        </section>

        {/* CTA */}
        <div className="mt-12 flex flex-col items-center">
          <Link href={base}>
            <button className="h-16 rounded-full bg-[#2D5BFF] px-10 text-[17px] font-semibold text-white shadow-sm transition hover:bg-[#1E47D9]">
              Let's start Milestone 1 →
            </button>
          </Link>
          <p className="mt-4 text-[13px] text-zinc-500">
            We'll start with one task. 35 minutes today.
          </p>
        </div>
      </main>
    </div>
  );
}

function GapItem({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C75024]" />
      <span>{children}</span>
    </li>
  );
}

function MilestoneCard({
  number,
  title,
  window,
  tasks,
  scoreFrom,
  scoreTo,
  status,
}: {
  number: string;
  title: string;
  window: string;
  tasks: string;
  scoreFrom: number;
  scoreTo: number | null;
  status: "next" | "locked";
}) {
  return (
    <div className="rounded-2xl bg-white p-6">
      <div className="flex items-start justify-between">
        <span className="text-3xl font-semibold tracking-tight text-[#2D5BFF]">
          {number}
        </span>
        {status === "next" ? (
          <span className="rounded-full bg-[#2D5BFF] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
            Starts next
          </span>
        ) : (
          <span className="rounded-full bg-zinc-200 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
            Locked
          </span>
        )}
      </div>
      <h3 className="mt-4 text-[17px] font-semibold text-zinc-900">{title}</h3>
      <p className="mt-1 text-xs text-zinc-500">{window}</p>
      <p className="mt-3 text-[12px] leading-relaxed text-zinc-600">{tasks}</p>
      <p className="mt-3 text-[11px] font-medium text-zinc-500">
        Score {scoreFrom} → {scoreTo ?? "placed"}
      </p>
    </div>
  );
}
