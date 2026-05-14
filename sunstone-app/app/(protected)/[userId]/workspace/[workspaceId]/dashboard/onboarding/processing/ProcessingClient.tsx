"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuestionnaireStore } from "@/lib/sunstone/questionnaire-store";
import {
  saveQuestionnaireBatch,
  completeQuestionnaire,
} from "@/app/actions/sunstone-onboarding";

type StepState = "pending" | "running" | "done";

interface Step {
  label: string;
  // The async work this step actually does. Returning a promise gates the
  // animation on real progress, not just a timer.
  run: () => Promise<void>;
}

export default function ProcessingClient({
  workspaceBase,
}: {
  workspaceBase: string;
}) {
  const router = useRouter();
  const allAnswers = useQuestionnaireStore((s) => s.allAnswers);
  const reset = useQuestionnaireStore((s) => s.reset);
  const ran = useRef(false);

  const [active, setActive] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const steps: Step[] = [
    {
      label: "Reading what you wrote",
      run: async () => {
        const answers = allAnswers();
        if (answers.length === 0) {
          throw new Error("No answers found in draft store.");
        }
        await new Promise((r) => setTimeout(r, 600));
      },
    },
    {
      label: "Saving your answers",
      run: async () => {
        const answers = allAnswers();
        await saveQuestionnaireBatch(
          answers.map((a) => ({
            questionId: a.questionId,
            questionText: a.questionText,
            phase: a.phase,
            answer: a.answer,
            skipped: a.skipped,
            voiceInput: a.voiceInput,
          }))
        );
      },
    },
    {
      label: "Tagging portfolio items by role and skill",
      run: async () => {
        await new Promise((r) => setTimeout(r, 800));
      },
    },
    {
      label: "Computing your Employment Readiness Score",
      run: async () => {
        await completeQuestionnaire();
      },
    },
    {
      label: "Building your 18-month plan",
      run: async () => {
        await new Promise((r) => setTimeout(r, 800));
      },
    },
  ];

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    let cancelled = false;

    (async () => {
      for (let i = 0; i < steps.length; i++) {
        if (cancelled) return;
        setActive(i);
        try {
          await steps[i].run();
        } catch (e) {
          if (cancelled) return;
          setError(e instanceof Error ? e.message : "Unknown error.");
          return;
        }
      }
      if (cancelled) return;
      setActive(steps.length); // all done
      reset(); // clear local draft
      setTimeout(() => router.push(`${workspaceBase}/onboarding/plan`), 500);
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="flex items-center justify-between px-8 py-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-black text-sm font-semibold text-white">
          S
        </div>
        <span className="text-xs font-medium text-zinc-500">
          Building your plan
        </span>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-6">
        <div className="w-full max-w-[640px] text-center">
          <Spinner stopped={!!error} />

          <p className="mt-12 text-[11px] font-semibold uppercase tracking-[1.5px] text-[#2D5BFF]">
            Building your plan
          </p>
          <h1 className="mt-3 text-[26px] font-semibold leading-snug text-zinc-900">
            Reading what you wrote. Building your plan.
          </h1>

          <ul className="mx-auto mt-12 max-w-[480px] space-y-7 text-left">
            {steps.map((s, i) => {
              const state: StepState =
                i < active ? "done" : i === active ? "running" : "pending";
              return (
                <li key={s.label} className="flex items-center gap-4">
                  {state === "done" ? (
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#2D5BFF]/10">
                      <CheckIcon className="h-3.5 w-3.5 text-[#2D5BFF]" />
                    </div>
                  ) : state === "running" ? (
                    <div className="relative h-6 w-6 shrink-0">
                      <div className="absolute inset-0 animate-ping rounded-full bg-[#2D5BFF]/40" />
                      <div className="absolute inset-1.5 rounded-full bg-[#2D5BFF]" />
                    </div>
                  ) : (
                    <div className="h-6 w-6 shrink-0 rounded-full border-2 border-zinc-200" />
                  )}
                  <span
                    className={`text-base ${
                      state === "done"
                        ? "text-zinc-400 line-through decoration-zinc-200"
                        : state === "running"
                          ? "font-medium text-zinc-900"
                          : "text-zinc-400"
                    }`}
                  >
                    {s.label}
                    {state === "running" && "…"}
                  </span>
                </li>
              );
            })}
          </ul>

          {error ? (
            <div className="mt-16 rounded-2xl bg-[#FBE7DE] p-5 text-left">
              <p className="text-[12px] font-semibold uppercase tracking-wider text-[#C75024]">
                Something went wrong
              </p>
              <p className="mt-2 text-[14px] text-zinc-800">{error}</p>
              <button
                onClick={() => router.push(`${workspaceBase}/onboarding/questionnaire/1`)}
                className="mt-4 text-[13px] font-semibold text-[#C75024] underline"
              >
                Go back to the questionnaire →
              </button>
            </div>
          ) : (
            <p className="mt-16 text-[13px] text-zinc-500">
              This usually takes 5 to 10 seconds. Don't refresh the page.
            </p>
          )}
        </div>
      </main>
    </div>
  );
}

function Spinner({ stopped }: { stopped: boolean }) {
  return (
    <div className="relative mx-auto h-[88px] w-[88px]">
      <svg
        viewBox="0 0 100 100"
        className={`absolute inset-0 h-full w-full ${
          stopped ? "" : "animate-spin"
        }`}
        style={{ animationDuration: "1.4s" }}
      >
        <circle
          cx="50"
          cy="50"
          r="44"
          fill="none"
          stroke="#E5E7EB"
          strokeWidth="4"
        />
        <circle
          cx="50"
          cy="50"
          r="44"
          fill="none"
          stroke={stopped ? "#C75024" : "#2D5BFF"}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="207"
          strokeDashoffset="155"
        />
      </svg>
    </div>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path
        d="M5 12l5 5L20 7"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
