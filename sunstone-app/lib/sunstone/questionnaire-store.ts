/**
 * Client-side questionnaire state. Collects all 16 answers in memory and
 * persists to localStorage so the student can close the tab mid-flow and
 * pick up where they left off. Server save happens once at the end.
 *
 * Why: previously every Next/Back/Skip click did a server roundtrip
 * (~5-6s with Supabase + Prisma over the pooler). For a 16-question flow
 * that adds 80-100s of wait time. Batch save = one ~2s call at the end.
 */

"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface PendingAnswer {
  questionId: string;
  questionText: string;
  phase: number;
  answer: string;
  skipped: boolean;
  voiceInput?: boolean;
  answeredAt: string; // ISO
}

interface QuestionnaireState {
  answers: Record<string, PendingAnswer>;
  setAnswer: (a: PendingAnswer) => void;
  removeAnswer: (questionId: string) => void;
  getAnswer: (questionId: string) => PendingAnswer | undefined;
  allAnswers: () => PendingAnswer[];
  reset: () => void;
}

export const useQuestionnaireStore = create<QuestionnaireState>()(
  persist(
    (set, get) => ({
      answers: {},
      setAnswer: (a) =>
        set((state) => ({
          answers: { ...state.answers, [a.questionId]: a },
        })),
      removeAnswer: (questionId) =>
        set((state) => {
          const next = { ...state.answers };
          delete next[questionId];
          return { answers: next };
        }),
      getAnswer: (questionId) => get().answers[questionId],
      allAnswers: () => Object.values(get().answers),
      reset: () => set({ answers: {} }),
    }),
    {
      name: "sunstone-questionnaire-draft",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
