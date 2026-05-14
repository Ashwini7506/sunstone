"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { submitQuest } from "@/app/actions/sunstone-quest";

type SelfDifficulty = "EASY" | "JUST_RIGHT" | "HARD";

export default function QuestSubmitForm({
  questId,
  reflectionPrompt,
  dashboardHref,
}: {
  questId: string;
  reflectionPrompt: string | null;
  dashboardHref: string;
}) {
  const router = useRouter();
  const [reflection, setReflection] = useState("");
  const [selfDifficulty, setSelfDifficulty] =
    useState<SelfDifficulty>("JUST_RIGHT");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await submitQuest(questId, reflection, selfDifficulty);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      // Score delta animation handled on the next page render; just go back
      // to dashboard with a refresh.
      router.push(dashboardHref);
      router.refresh();
    });
  }

  return (
    <section className="rounded-3xl bg-[#F5F5F5] p-8">
      <p className="text-[11px] font-semibold uppercase tracking-[1px] text-zinc-500">
        Submit your work
      </p>
      <form onSubmit={handleSubmit} className="mt-5 space-y-5">
        <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-zinc-300 bg-white px-6 py-10 text-center">
          <p className="text-[14px] font-medium text-zinc-700">
            Drag your file here, or click to upload
          </p>
          <p className="text-[11px] text-zinc-500">
            File upload wiring next — for now, the reflection alone records
            completion.
          </p>
        </div>

        {reflectionPrompt && (
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[1px] text-zinc-500">
              Reflection
            </p>
            <textarea
              rows={3}
              required
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              placeholder={reflectionPrompt}
              className="w-full rounded-xl border border-zinc-200 bg-white p-4 text-[14px] focus:border-[#2D5BFF] focus:outline-none"
            />
          </div>
        )}

        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[1px] text-zinc-500">
            How did this feel?
          </p>
          <div className="flex gap-2">
            {(["EASY", "JUST_RIGHT", "HARD"] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setSelfDifficulty(d)}
                className={`flex-1 rounded-full border px-4 py-2 text-[13px] font-medium transition ${
                  selfDifficulty === d
                    ? "border-transparent bg-[#2D5BFF] text-white"
                    : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400"
                }`}
              >
                {d === "EASY" ? "Too easy" : d === "JUST_RIGHT" ? "Just right" : "Tough"}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-zinc-500">
            This calibrates how confidently we update your skill ratings.
          </p>
        </div>

        {error && (
          <p className="text-[13px] text-[#C75024]">{error}</p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="h-14 w-full rounded-full bg-[#2D5BFF] text-[15px] font-semibold text-white hover:bg-[#1E47D9] disabled:opacity-60"
        >
          {pending ? "Submitting…" : "Submit task →"}
        </button>
      </form>
    </section>
  );
}
