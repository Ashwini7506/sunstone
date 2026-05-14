import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getCurrentUserServer } from "@/lib/get-current-user";
import { db } from "@/lib/db";
import { pickTodaysQuest } from "@/lib/sunstone/quest-select";
import QuestSubmitForm from "./QuestSubmitForm";

export default async function TodaysTaskPage({
  params,
}: {
  params: Promise<{ userId: string; workspaceId: string }>;
}) {
  const { userId, workspaceId } = await params;
  const base = `/${userId}/workspace/${workspaceId}/dashboard`;
  const user = await getCurrentUserServer();
  if (!user.questionnaireCompleted) redirect(`${base}/onboarding`);

  const quest = await pickTodaysQuest(user.id);
  if (!quest) {
    return (
      <main className="mx-auto max-w-[720px] px-8 py-16">
        <h1 className="text-3xl font-semibold text-zinc-900">
          No quest available right now.
        </h1>
        <p className="mt-3 text-zinc-600">
          You've cleared everything queued. Next batch unlocks when this
          milestone progresses.
        </p>
        <Link
          href={base}
          className="mt-6 inline-block text-sm font-medium text-[#2D5BFF]"
        >
          ← Back to dashboard
        </Link>
      </main>
    );
  }

  const milestone = await db.studentMilestone.findUnique({
    where: { id: quest.milestoneId },
  });
  if (!milestone) notFound();

  const inputs = (quest.inputs ?? []) as Array<{
    name: string;
    type: "csv" | "pdf" | "video";
    size?: string;
  }>;

  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-10 border-b border-zinc-100 bg-white px-8 py-4">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between">
          <Link
            href={base}
            className="flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-900"
          >
            <span>←</span> Back to dashboard
          </Link>
          <span className="text-xs font-medium text-zinc-500">
            Milestone {milestone.milestoneNumber} · {quest.subMilestone} ·{" "}
            {quest.subMilestoneNumber}
          </span>
          <span className="text-xs font-medium text-zinc-700">
            {user.name?.split(" ")[0]} · Sem {user.semester ?? "—"}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-8 py-10">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
          <div className="space-y-6">
            <section className="rounded-3xl bg-[#F5F5F5] p-10">
              <p className="text-[11px] font-semibold uppercase tracking-[1px] text-[#2D5BFF]">
                Today ·{" "}
                {new Date().toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                })}{" "}
                · {quest.estimatedMinutes} min · {quest.difficulty}
              </p>
              <h1 className="mt-4 text-[36px] font-semibold leading-tight tracking-tight text-zinc-900">
                {quest.title}
              </h1>

              {/* description is structured Markdown with H1 sections:
                  # Lesson · # Scorecard · # Task · # Reflection */}
              <article className="prose prose-zinc mt-6 max-w-none text-[15px] leading-relaxed prose-headings:font-semibold prose-h1:mt-8 prose-h1:mb-3 prose-h1:text-[20px] prose-h1:tracking-tight prose-h1:text-[#2D5BFF] prose-h2:text-[17px] prose-p:my-3 prose-strong:text-zinc-900 prose-table:my-4 prose-th:bg-zinc-50 prose-th:p-2 prose-th:text-left prose-th:text-[12px] prose-th:font-semibold prose-td:border-t prose-td:border-zinc-100 prose-td:p-2 prose-td:text-[13px] prose-li:my-1">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {quest.description}
                </ReactMarkdown>
              </article>

              <div className="mt-8 border-t border-zinc-200 pt-6">
                <p className="text-[11px] font-semibold uppercase tracking-[1px] text-zinc-500">
                  Outcomes
                </p>
                <ul className="mt-3 space-y-2">
                  {quest.whatYouLearn.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-[14px] text-zinc-700"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2D5BFF]" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {inputs.length > 0 && (
              <section className="rounded-3xl bg-[#F5F5F5] p-8">
                <p className="text-[11px] font-semibold uppercase tracking-[1px] text-zinc-500">
                  Inputs you need
                </p>
                <ul className="mt-4 space-y-2.5">
                  {inputs.map((input) => (
                    <li
                      key={input.name}
                      className="flex items-center justify-between rounded-xl bg-white px-4 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-lg">
                          {input.type === "csv"
                            ? "📊"
                            : input.type === "pdf"
                              ? "📄"
                              : "📺"}
                        </span>
                        <div>
                          <p className="text-[14px] font-medium text-zinc-900">
                            {input.name}
                          </p>
                          {input.size && (
                            <p className="text-[11px] text-zinc-500">
                              {input.size}
                            </p>
                          )}
                        </div>
                      </div>
                      <button className="text-[13px] font-medium text-[#2D5BFF]">
                        {input.type === "video" ? "Watch" : "Download"}
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <QuestSubmitForm
              questId={quest.id}
              reflectionPrompt={quest.reflectionPrompt}
              dashboardHref={base}
            />
          </div>

          <aside className="space-y-4">
            <section className="rounded-2xl bg-[#F5F5F5] p-6">
              <p className="text-[11px] font-semibold uppercase tracking-[1px] text-zinc-500">
                What this task moves
              </p>
              <KV
                k={`Score for ${user.targetRoles?.[0] ?? "your role"}`}
                v={`+${quest.scoreImpact} est.`}
              />
              <KV k="Reward points" v={`+${quest.rewardPoints}`} />
              <KV
                k="Milestone progress"
                v={`${milestone.subQuestsDone}/${milestone.subQuestsTotal}`}
              />
            </section>
          </aside>
        </div>
      </main>
    </div>
  );
}

function KV({ k, v }: { k: string; v: string }) {
  return (
    <div className="mt-2 flex items-baseline justify-between gap-3">
      <span className="text-[13px] text-zinc-600">{k}:</span>
      <span className="text-[13px] font-medium text-zinc-900">{v}</span>
    </div>
  );
}
