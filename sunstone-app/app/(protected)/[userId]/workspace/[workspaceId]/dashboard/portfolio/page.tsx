import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUserServer } from "@/lib/get-current-user";
import { db } from "@/lib/db";

export default async function PortfolioPage({
  params,
}: {
  params: Promise<{ userId: string; workspaceId: string }>;
}) {
  const { userId, workspaceId } = await params;
  const dashBase = `/${userId}/workspace/${workspaceId}/dashboard`;
  const user = await getCurrentUserServer();
  if (!user.questionnaireCompleted) redirect(`${dashBase}/onboarding`);

  const entries = await db.portfolioEntry.findMany({
    where: { userId: user.id, hidden: false },
    orderBy: { createdAt: "desc" },
  });

  const total = entries.length;
  const peerVerified = entries.filter((e) => e.peerVerified).length;
  const fromQuestionnaire = entries.filter(
    (e) => e.source === "QUESTIONNAIRE"
  ).length;
  const fromQuests = entries.filter((e) => e.source === "QUEST_OUTPUT").length;

  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-10 border-b border-zinc-100 bg-white px-8 py-4">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between">
          <Link
            href={dashBase}
            className="text-sm text-zinc-500 hover:text-zinc-900"
          >
            ← Back to dashboard
          </Link>
          <span className="text-xs font-medium text-zinc-500">
            Portfolio · {user.name?.split(" ")[0]}
          </span>
          <span className="w-32" />
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-8 py-10">
        <div className="mb-8 flex items-end justify-between">
          <h1 className="text-5xl font-bold uppercase tracking-tight text-zinc-900">
            Portfolio
          </h1>
          <span className="text-sm text-zinc-500">
            {total} items · {peerVerified} peer-verified
          </span>
        </div>

        {/* Stats strip */}
        <section className="mb-6 rounded-3xl bg-[#F5F5F5] p-6">
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            <Stat label="Items captured" value={total.toString()} />
            <Stat label="Peer-verified" value={peerVerified.toString()} />
            <Stat
              label="From questionnaire"
              value={fromQuestionnaire.toString()}
            />
            <Stat label="From quests" value={fromQuests.toString()} />
          </div>
        </section>

        {entries.length === 0 ? (
          <EmptyState />
        ) : (
          <ul className="space-y-3">
            {entries.map((entry) => (
              <li
                key={entry.id}
                className="rounded-2xl border border-zinc-100 bg-white p-5 transition hover:border-zinc-200 hover:shadow-sm"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="mb-1.5 flex flex-wrap items-center gap-2">
                      <SourceChip source={entry.source} />
                      {entry.peerVerified && (
                        <span className="rounded-full bg-[#2D5BFF]/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#2D5BFF]">
                          Peer verified
                        </span>
                      )}
                      {entry.roleTags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="text-[10px] font-medium text-zinc-500"
                        >
                          · {tag}
                        </span>
                      ))}
                    </div>
                    <h3 className="text-[16px] font-medium text-zinc-900">
                      {entry.title}
                    </h3>
                    {entry.description && (
                      <p className="mt-1 line-clamp-2 text-[13px] text-zinc-600">
                        {entry.description}
                      </p>
                    )}
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-[11px] text-zinc-500">
                      {new Date(entry.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                      })}
                    </p>
                    {entry.scoreContribution > 0 && (
                      <p className="mt-1 text-[11px] font-medium text-[#2D5BFF]">
                        +{entry.scoreContribution.toFixed(1)} Score
                      </p>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-3xl font-semibold tracking-tight text-zinc-900">
        {value}
      </p>
      <p className="mt-1 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
        {label}
      </p>
    </div>
  );
}

function SourceChip({ source }: { source: string }) {
  const labels: Record<string, string> = {
    QUESTIONNAIRE: "From questionnaire",
    QUEST_OUTPUT: "Quest output",
    EXTERNAL_IMPORT: "External",
    MANUAL_ADD: "Added by you",
    RECRUITER_TAILOR: "Recruiter tailor",
  };
  return (
    <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-600">
      {labels[source] ?? source}
    </span>
  );
}

function EmptyState() {
  return (
    <div className="rounded-3xl border border-dashed border-zinc-200 px-8 py-16 text-center">
      <p className="text-zinc-500">
        Your portfolio is empty. Complete a quest to add your first item.
      </p>
    </div>
  );
}
