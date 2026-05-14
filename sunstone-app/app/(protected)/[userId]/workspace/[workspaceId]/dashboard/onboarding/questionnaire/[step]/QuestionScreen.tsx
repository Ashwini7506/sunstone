"use client";

import { useState, useTransition, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  type QuestionDef,
  type AnswerType,
  TOTAL_STEPS,
} from "@/lib/sunstone/questionnaire";
import { useQuestionnaireStore } from "@/lib/sunstone/questionnaire-store";

interface Props {
  workspaceBase: string;
  question: QuestionDef;
  total: number;
  // initialAnswer is only used as a hint when the user has previously submitted
  // answers to the server (e.g., legacy session). Local draft store takes
  // precedence — that's what makes back/forward instant.
  initialAnswer: string | null;
  initialSkipped: boolean;
}

const PHASE_NUM: Record<QuestionDef["phase"], number> = {
  school: 1,
  "11_12": 2,
  college: 3,
  skills: 4,
  goal: 5,
};

export default function QuestionScreen({
  workspaceBase,
  question,
  total,
  initialAnswer,
}: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  // Hydrate from store first; fall back to server-provided answer if any.
  const setAnswer = useQuestionnaireStore((s) => s.setAnswer);
  const getAnswer = useQuestionnaireStore((s) => s.getAnswer);

  const stored = getAnswer(question.id)?.answer ?? initialAnswer;
  const initial = useMemo(
    () => parseInitial(question.type, stored ?? null),
    [question.type, stored]
  );

  const [chipSelection, setChipSelection] = useState<string[]>(
    Array.isArray(initial) ? initial : []
  );
  const [textValue, setTextValue] = useState<string>(
    typeof initial === "string" ? initial : ""
  );

  // Keep store in sync on the way out (whenever inputs change, we update
  // the draft so Back doesn't lose anything).
  useEffect(() => {
    const serialized = serialize(question.type, chipSelection, textValue);
    if (serialized.length === 0 || serialized === "[]" || serialized === '{"chips":[],"text":""}') {
      return;
    }
    setAnswer({
      questionId: question.id,
      questionText: question.question,
      phase: PHASE_NUM[question.phase],
      answer: serialized,
      skipped: false,
      answeredAt: new Date().toISOString(),
    });
  }, [chipSelection, textValue, question, setAnswer]);

  const isMulti = question.type === "chips_multi";
  const isSingle = question.type === "chips_single";
  const isText =
    question.type === "text_short" || question.type === "text_long";
  const isHybrid = question.type === "text_with_chips";

  const hasAnswer =
    chipSelection.length > 0 || textValue.trim().length > 0;

  function toggleChip(chip: string) {
    if (isSingle) {
      setChipSelection([chip]);
      return;
    }
    setChipSelection((prev) =>
      prev.includes(chip) ? prev.filter((c) => c !== chip) : [...prev, chip]
    );
  }

  // No server roundtrip here — just route. Server save happens once on
  // Processing page.
  function goNext() {
    startTransition(() => {
      if (question.step >= TOTAL_STEPS) {
        router.push(`${workspaceBase}/onboarding/processing`);
      } else {
        router.push(`${workspaceBase}/onboarding/questionnaire/${question.step + 1}`);
      }
    });
  }
  function goBack() {
    if (question.step <= 1) return;
    startTransition(() => {
      router.push(`${workspaceBase}/onboarding/questionnaire/${question.step - 1}`);
    });
  }
  function skip() {
    // Mark as skipped in the draft store
    setAnswer({
      questionId: question.id,
      questionText: question.question,
      phase: PHASE_NUM[question.phase],
      answer: "",
      skipped: true,
      answeredAt: new Date().toISOString(),
    });
    startTransition(() => {
      if (question.step >= TOTAL_STEPS) {
        router.push(`${workspaceBase}/onboarding/processing`);
      } else {
        router.push(`${workspaceBase}/onboarding/questionnaire/${question.step + 1}`);
      }
    });
  }

  const progress = (question.step / total) * 100;

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="sticky top-0 z-10 border-b border-zinc-100 bg-white px-8 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-black text-xs font-semibold text-white">
            S
          </div>
          <span className="text-sm font-medium text-zinc-500">
            Question {question.step} of {total}
          </span>
          <a
            href={workspaceBase}
            className="text-sm font-medium text-zinc-500 hover:text-zinc-700"
          >
            Save and come back later
          </a>
        </div>
        <div className="mx-auto mt-3 h-1 max-w-7xl overflow-hidden rounded-full bg-zinc-100">
          <div
            className="h-full bg-[#2D5BFF] transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 py-16">
        <div className="w-full max-w-[720px]">
          <p className="mb-8 text-[11px] font-semibold uppercase tracking-[1.5px] text-[#2D5BFF]">
            {question.phaseLabel}
          </p>
          <h1 className="mb-3 text-4xl font-semibold leading-[1.15] tracking-tight text-zinc-900">
            {question.question}
          </h1>
          {question.caption && (
            <p className="mb-12 text-[17px] leading-relaxed text-zinc-600">
              {question.caption}
            </p>
          )}

          {(isMulti || isSingle || isHybrid) && question.chips && (
            <div className="mb-8 flex flex-wrap gap-2.5">
              {question.chips.map((chip) => {
                const active = chipSelection.includes(chip);
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => toggleChip(chip)}
                    disabled={pending}
                    className={`rounded-full border px-5 py-3 text-[15px] font-medium transition ${
                      active
                        ? "border-transparent bg-[#2D5BFF] text-white"
                        : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400"
                    }`}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>
          )}

          {(isText || isHybrid) && (
            <div className="mb-8">
              {question.type === "text_long" ? (
                <Textarea
                  value={textValue}
                  onChange={(e) => setTextValue(e.target.value)}
                  placeholder={question.placeholder ?? ""}
                  rows={6}
                  className="rounded-2xl border-zinc-200 bg-white p-5 text-base"
                  disabled={pending}
                />
              ) : (
                <Input
                  value={textValue}
                  onChange={(e) => setTextValue(e.target.value)}
                  placeholder={question.placeholder ?? ""}
                  className="h-14 rounded-2xl border-zinc-200 bg-white px-5 text-base"
                  disabled={pending}
                />
              )}
            </div>
          )}

          <div className="flex items-center justify-between border-t border-zinc-100 pt-6">
            <Button
              variant="ghost"
              className="text-zinc-500 hover:text-zinc-900"
              onClick={goBack}
              disabled={pending || question.step === 1}
            >
              ← Back
            </Button>

            {question.skippable && (
              <Button
                variant="ghost"
                className="text-zinc-500 hover:text-[#C75024]"
                onClick={skip}
                disabled={pending}
              >
                Skip this question
              </Button>
            )}

            <Button
              onClick={goNext}
              disabled={
                pending ||
                (!question.skippable && !hasAnswer && question.type !== "text_with_chips")
              }
              className="h-12 rounded-full bg-[#2D5BFF] px-7 font-semibold text-white hover:bg-[#1E47D9] disabled:bg-zinc-200 disabled:text-zinc-400"
            >
              {pending
                ? "…"
                : question.step >= TOTAL_STEPS
                  ? "Finish →"
                  : "Next →"}
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}

function parseInitial(
  type: AnswerType,
  raw: string | null
): string | string[] | null {
  if (!raw) return null;
  if (type === "chips_multi" || type === "chips_single") {
    try {
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) return arr.map(String);
    } catch {
      /* fall through */
    }
    return raw.split(",").map((s) => s.trim());
  }
  return raw;
}

function serialize(
  type: AnswerType,
  chipSelection: string[],
  textValue: string
): string {
  if (type === "chips_multi" || type === "chips_single") {
    return JSON.stringify(chipSelection);
  }
  if (type === "text_with_chips") {
    return JSON.stringify({ chips: chipSelection, text: textValue.trim() });
  }
  return textValue.trim();
}
