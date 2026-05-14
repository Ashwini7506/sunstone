/**
 * P3 Score Engine — deterministic. Reads SkillRating rows (rated by the LLM
 * skill rater + updated by deterministic recompute on every event) and
 * multiplies by the role's skillWeights to produce a 0–100 score.
 *
 * Formula v2:
 *   score = Σ (skillRating[s].rating × skillRating[s].confidence × role.weight[s]) × 100
 *
 * Confidence-weighted: a high rating with low confidence contributes less.
 * That makes Score grow as evidence accumulates (peer verification, quest
 * completion) rather than spiking off a single self-claim.
 */
import type { SkillRating, RoleTaxonomy } from "@prisma/client";

export const FORMULA_VERSION = "v2";

export interface ScoreOutput {
  score: number;
  confidenceMin: number;
  confidenceMax: number;
  formulaVersion: string;
  topEvidence: Array<{
    skill: string;
    contribution: number;
    evidence: string | null;
  }>;
  gapList: Array<{
    skill: string;
    weight: number;
    currentRating: number;
    gapForFullCredit: number;
  }>;
}

export function computeScore(
  ratings: SkillRating[],
  role: Pick<RoleTaxonomy, "skillWeights" | "expectedSkills" | "displayName">
): ScoreOutput {
  const weights = (role.skillWeights as Record<string, number>) ?? {};
  const expected = role.expectedSkills ?? [];

  // Index ratings by skill
  const byskill = new Map<string, SkillRating>();
  for (const r of ratings) byskill.set(r.skill, r);

  let total = 0;
  const perSkill: Array<{
    skill: string;
    weight: number;
    rating: number;
    confidence: number;
    contribution: number;
    evidence: string | null;
  }> = [];

  for (const s of expected) {
    const weight = weights[s] ?? 0;
    const r = byskill.get(s);
    const rating = r?.rating ?? 0;
    const confidence = r?.confidence ?? 0;
    // Confidence-weighted contribution: 0..weight
    const contribution = rating * confidence * weight;
    total += contribution;
    perSkill.push({
      skill: s,
      weight,
      rating,
      confidence,
      contribution,
      evidence: r?.lastEvidence ?? null,
    });
  }

  const score = Math.round(clamp(total * 100, 0, 100));

  // Confidence band: tighter as overall confidence grows.
  const avgConfidence =
    perSkill.length > 0
      ? perSkill.reduce((s, p) => s + p.confidence, 0) / perSkill.length
      : 0;
  const band = Math.max(1, Math.round(6 * (1 - avgConfidence)));
  const confidenceMin = Math.max(0, score - band);
  const confidenceMax = Math.min(100, score + band);

  const topEvidence = [...perSkill]
    .sort((a, b) => b.contribution - a.contribution)
    .slice(0, 5)
    .map((p) => ({
      skill: p.skill,
      contribution: round2(p.contribution * 100),
      evidence: p.evidence,
    }));

  const gapList = [...perSkill]
    .map((p) => ({
      skill: p.skill,
      weight: p.weight,
      currentRating: round2(p.rating),
      gapForFullCredit: round2(p.weight * (1 - p.rating * p.confidence)),
    }))
    .filter((g) => g.gapForFullCredit > 0.01)
    .sort((a, b) => b.gapForFullCredit - a.gapForFullCredit)
    .slice(0, 8);

  return {
    score,
    confidenceMin,
    confidenceMax,
    formulaVersion: FORMULA_VERSION,
    topEvidence,
    gapList,
  };
}

function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
