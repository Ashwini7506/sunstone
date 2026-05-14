/**
 * Skill Rater — LLM call. Reads a student's questionnaire answers and rates
 * them against THIS role's expectedSkills (role-dynamic, no hardcode).
 *
 * Runs once at questionnaire completion (per target role). Persists as
 * SkillEvent rows with source=QUESTIONNAIRE, plus seeds the SkillRating
 * rows via recomputeSkillRating().
 *
 * Returns the initial rating per skill — caller writes events + ratings.
 */
import { llmJson } from "@/lib/ai/llm";

export const RATER_VERSION = "skill-rater-v1";

export type SkillLevel = "NONE" | "EXPOSURE" | "APPLIED" | "SHIPPED";

export interface RaterInput {
  studentName: string;
  semester: number;
  branch: string;
  targetRole: { slug: string; displayName: string; expectedSkills: string[] };
  // Each answer: { questionId, questionText, answer, skipped, phase }
  answers: Array<{
    questionId: string;
    questionText: string;
    answer: string;
    skipped: boolean;
    phase: number;
  }>;
}

export interface SkillRatingOutput {
  skill: string; // must be one of role.expectedSkills (slug)
  rating: number; // 0..1
  confidence: number; // 0..1
  level: SkillLevel;
  evidence: string; // quote or paraphrase from answers
  gap: string; // what's blocking the next level
}

export async function rateSkillsFromQuestionnaire(
  input: RaterInput
): Promise<SkillRatingOutput[]> {
  const skillList = input.targetRole.expectedSkills.join(", ");

  const system = `You are Sunstone's Skill Rater. Read a student's onboarding answers and rate them against the skills required for their target role.

For each skill in the input list, output:
- rating: 0..1 (current proficiency)
- confidence: 0..1 (how strongly the answers speak to this skill)
- level: one of NONE, EXPOSURE, APPLIED, SHIPPED
- evidence: short quote or paraphrase from the answers (or empty if no evidence)
- gap: what's blocking the next level (one sentence)

Level rules:
- NONE       (rating < 0.20): never touched it
- EXPOSURE   (0.20–0.50): coursework / videos / tutorials only
- APPLIED    (0.50–0.75): used in a personal project or assignment
- SHIPPED    (0.75–1.00): shipped to real users / handled real data

Confidence rules:
- If the answers directly speak to this skill (mentioned tools/projects), confidence ≥ 0.6
- If skill is inferred indirectly, confidence 0.3–0.5
- If no signal at all in the answers, confidence < 0.3 and evidence is empty

OUTPUT SCHEMA (JSON, no prose):
{
  "ratings": [
    {
      "skill": "<must be one of the input skills>",
      "rating": 0.15,
      "confidence": 0.55,
      "level": "EXPOSURE",
      "evidence": "Mentioned watching YouTube tutorials on SQL but no projects",
      "gap": "No hands-on project where SQL was used end-to-end"
    }
  ]
}

You MUST emit exactly one entry per input skill. Skill slugs in output must match input slugs exactly.`;

  const answersBlock = input.answers
    .filter((a) => !a.skipped && a.answer && a.answer.trim().length > 0)
    .map((a) => `[${a.questionId}] ${a.questionText}\n→ ${a.answer}`)
    .join("\n\n");

  const user = `Student: ${input.studentName}, Sem ${input.semester}, ${input.branch}.
Target role: ${input.targetRole.displayName}.

Skills to rate (output one entry per skill, slug must match exactly):
${skillList}

Student's onboarding answers:

${answersBlock || "(no substantive answers)"}

Rate every skill against these answers. JSON only.`;

  const result = await llmJson<{ ratings: SkillRatingOutput[] }>(
    [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    { temperature: 0.2, maxTokens: 3072, timeoutSec: 90 }
  );

  if (!Array.isArray(result.ratings) || result.ratings.length === 0) {
    throw new Error("Skill rater returned no ratings.");
  }

  // Defensive: filter out any skills the LLM hallucinated outside the input list
  const validSkills = new Set(input.targetRole.expectedSkills);
  const filtered = result.ratings.filter((r) => validSkills.has(r.skill));

  // Backfill missing skills with NONE/0 so every expected skill has a row
  const present = new Set(filtered.map((r) => r.skill));
  for (const s of input.targetRole.expectedSkills) {
    if (!present.has(s)) {
      filtered.push({
        skill: s,
        rating: 0,
        confidence: 0.2,
        level: "NONE",
        evidence: "",
        gap: "No signal in questionnaire answers",
      });
    }
  }
  return filtered;
}
