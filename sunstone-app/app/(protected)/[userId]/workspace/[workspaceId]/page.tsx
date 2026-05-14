import Link from "next/link";
import { getCurrentUserServer } from "@/lib/get-current-user";
import { db } from "@/lib/db";

export default async function WorkspaceHome({
  params,
}: {
  params: Promise<{ userId: string; workspaceId: string }>;
}) {
  const { userId, workspaceId } = await params;
  const user = await getCurrentUserServer();
  const workspace = await db.workspace.findUnique({
    where: { id: workspaceId },
    select: { name: true, description: true },
  });

  const dashHref = `/${userId}/workspace/${workspaceId}/dashboard`;
  const firstName = user.name?.split(" ")[0] ?? "there";

  return (
    <main className="mx-auto max-w-[1100px] px-10 py-16">
      <p className="text-[11px] font-semibold uppercase tracking-[1.5px] text-[#2D5BFF]">
        {workspace?.name ?? "Your growthspace"}
      </p>
      <h1 className="mt-3 text-5xl font-semibold tracking-tight text-zinc-900">
        Welcome back, {firstName}.
      </h1>
      <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-zinc-600">
        {workspace?.description ||
          "This is your growthspace — everything Sunstone builds for you lives here. Open the Dashboard to begin your 18-month employment readiness journey."}
      </p>

      <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-2">
        <Link href={dashHref} className="group">
          <div className="rounded-3xl border border-zinc-100 bg-[#F5F5F5] p-8 transition hover:border-[#2D5BFF]/30 hover:bg-white hover:shadow-sm">
            <p className="text-[11px] font-semibold uppercase tracking-[1px] text-[#2D5BFF]">
              Start here
            </p>
            <h3 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-900">
              Open your Dashboard →
            </h3>
            <p className="mt-3 text-[14px] leading-relaxed text-zinc-600">
              Sem confirm, 16-question conversation, your personalised plan,
              today's quest. The story starts here.
            </p>
          </div>
        </Link>

        <div className="rounded-3xl border border-zinc-100 bg-white p-8">
          <p className="text-[11px] font-semibold uppercase tracking-[1px] text-zinc-500">
            What's inside
          </p>
          <ul className="mt-3 space-y-2 text-[14px] text-zinc-700">
            <li>· Dashboard — daily quests + Score</li>
            <li>· Portfolio — your evidence</li>
            <li>· Resume — auto-built per role</li>
            <li>· Rewards — points you earn</li>
          </ul>
        </div>
      </div>
    </main>
  );
}
