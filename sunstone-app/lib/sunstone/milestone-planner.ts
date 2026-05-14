/**
 * Milestone Planner — LLM call. Takes a student's state at questionnaire
 * completion and emits the 18-month plan as 4 milestones.
 *
 * Output is per-user and per-role-context (not a hardcoded template). The
 * planner sees: student profile, target role, current score baseline,
 * months-to-placement window. It outputs milestone shape: count (3–5),
 * names, target end dates (anchored on enrollmentYear + semester), score
 * arc, sub-milestone task themes.
 *
 * Persisted to StudentMilestone rows + meta JSON.
 */
import { llmJson } from "@/lib/ai/llm";

export const PLANNER_VERSION = "milestone-planner-v2";

export interface PlannerInput {
  studentName: string;
  semester: number;
  branch: string;
  targetRole: { slug: string; displayName: string; expectedSkills: string[] };
  monthsToPlacement: number;
  currentScore: number;
  targetScore: number; // typically 70 by Sem 7
  portfolioCount: number;
  // Concise summary of what the student said in onboarding
  studentSummary: string;
  // Skill ratings from the Skill Rater — planner uses these to target gaps.
  // Sorted descending by (weight × (1 - rating × confidence)) so the planner
  // sees biggest gaps first.
  ratedSkills: Array<{
    skill: string;
    rating: number;
    confidence: number;
    level: "NONE" | "EXPOSURE" | "APPLIED" | "SHIPPED";
    weight: number;
    gap: string;
  }>;
}

export interface PlannedMilestone {
  milestoneNumber: number;
  name: string;
  startMonthOffset: number;
  endMonthOffset: number;
  scoreFrom: number;
  scoreTo: number | null;
  subMilestones: Array<{
    name: string;
    taskThemes: string[];
    estimatedQuests: number;
  }>;
  whyThisMatters: string;
}

export async function planMilestones(
  input: PlannerInput
): Promise<PlannedMilestone[]> {
  const system = `You are Sunstone's Milestone Planner. Given a student's profile and target role, you design a 12–18 month sequence of 3 to 5 milestones that takes them from their current Employment Readiness Score to placement-ready.

Each milestone covers a distinct phase (e.g., Resume Building, First Real Experience, Specialisation, Placement Season). Within each milestone, list 2 to 4 sub-milestones with task themes — the actual quests will be generated later from these themes.

The score arc must rise monotonically. The last milestone's scoreTo is null (placement = outcome, not score).

OUTPUT SCHEMA (JSON, no prose):
{
  "milestones": [
    {
      "milestoneNumber": 1,
      "name": "Resume Building",
      "startMonthOffset": 0,
      "endMonthOffset": 4,
      "scoreFrom": 31,
      "scoreTo": 47,
      "subMilestones": [
        { "name": "Foundation Skills", "taskThemes": ["Excel mastery", "SQL basics"], "estimatedQuests": 6 },
        { "name": "First Real Project", "taskThemes": ["End-to-end data project with public dataset"], "estimatedQuests": 4 }
      ],
      "whyThisMatters": "Get a baseline resume and a real project to anchor the rest of the journey."
    }
  ]
}

Rules:
- Sum of estimatedQuests across all sub-milestones of one milestone = 15–20.
- Score deltas: M1 +15, M2 +13, M3 +12, M4 = null (placement).
- monthOffsets are months from today; total window = monthsToPlacement.
- Task themes are short (under 6 words), action-oriented, role-specific.`;

  // Biggest gaps first, with concrete current level. Planner targets these
  // sequentially across milestones — weakest important skills go in M1.
  const ratedBlock = input.ratedSkills
    .map(
      (s) =>
        `  - ${s.skill}: rating ${s.rating.toFixed(2)} (${s.level}, conf ${s.confidence.toFixed(2)}, weight ${s.weight.toFixed(2)}) — ${s.gap}`
    )
    .join("\n");

  const user = `Student: ${input.studentName}, Sem ${input.semester}, ${input.branch}.
Target role: ${input.targetRole.displayName}.
Months to placement: ${input.monthsToPlacement}.
Current Score: ${input.currentScore}.
Target by Sem 7: ${input.targetScore}.
Portfolio entries: ${input.portfolioCount}.

Current skill ratings for this role (biggest gaps first):
${ratedBlock}

What the student told us in onboarding:
${input.studentSummary}

Design their 3–5 milestone plan. Milestone 1 must target the 2–3 weakest high-weight skills. JSON only.`;

  const result = await llmJson<{ milestones: PlannedMilestone[] }>(
    [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    { temperature: 0.4, maxTokens: 2048, timeoutSec: 90 }
  );

  if (!result.milestones || !Array.isArray(result.milestones)) {
    throw new Error("Milestone planner returned no milestones.");
  }
  return result.milestones;
}
