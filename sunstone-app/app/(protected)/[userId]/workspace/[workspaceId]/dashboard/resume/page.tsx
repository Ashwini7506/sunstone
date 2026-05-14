import { getCurrentUserServer } from "@/lib/get-current-user";

export default async function ResumePage() {
  const user = await getCurrentUserServer();
  const targetRole = user.targetRoles?.[0] ?? "Data Analyst";

  return (
    <main className="mx-auto max-w-[1200px] px-10 py-10">
      <div className="mb-8 flex items-end justify-between">
        <h1 className="text-5xl font-bold uppercase tracking-tight text-zinc-900">
          Resume
        </h1>
        <div className="flex items-center gap-2 text-sm text-zinc-500">
          <span>Generating for: {targetRole}</span>
        </div>
      </div>

      <div className="rounded-3xl bg-[#F5F5F5] p-12 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[1.5px] text-[#2D5BFF]">
          Coming with Milestone 1.5
        </p>
        <h2 className="mt-4 text-2xl font-semibold tracking-tight text-zinc-900">
          Dynamic Resume Builder unlocks at the end of Excel Mastery
        </h2>
        <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-zinc-600">
          Once you've completed the Excel sub-quests, your resume v1 auto-generates
          from your Smart Portfolio entries, tailored to your target role. Every
          line traces back to a verified evidence item.
        </p>
        <p className="mt-6 text-[13px] text-zinc-500">
          Complete 6 more sub-quests in 1.1 Excel Mastery to unlock.
        </p>
      </div>
    </main>
  );
}
