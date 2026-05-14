<div class="title-block" markdown="1">

# Employment Readiness

<p class="eyebrow">Sunstone</p>
<p class="subhead">Product Document</p>

Prepared by: Ashwini Mishra  
Date: 14 May 2026

## Index

| § | Section | Page |
|---|---|---|
| 1 | Objective | 2 |
| 2 | Problem | 2 |
| 3 | Solution — student / Sunstone / recruiter | 2 |
| 4 | User Journey (flowchart) | 3 |
| 5 | Design Tradeoffs | 5 |
| 6 | Market Sizing, Beachhead & Projected Impact | 5 |
| 7 | Features — what we built | 6 |
| 8 | Tradeoffs | 6 |
| 9 | AI Evals | 7 |
| 10 | Success Metrics | 8 |
| 11 | Appendix — Glossary | 9 |

## Build Timeline

| Day | Built |
|---|---|
| **12 May** | Idea, FRD, BRD, PRDs (Student / Sunstone / Recruiter) |
| **13 May** | Architecture, Requirements, Plan, Student Prototype |
| **14 May** | Documentation, production build, Miro user journey, AI eval design |

## Links

- **GitHub repo:** [github.com/Ashwini7506/sunstone](https://github.com/Ashwini7506/sunstone)
- **Working prototype:** [sunstone-l2hu.vercel.app](https://sunstone-l2hu.vercel.app/) — Next.js 15 + Supabase + Prisma + OpenRouter
- **User journey flowchart:** [miro.com/app/board/uXjVHT1aqsA=](https://miro.com/app/board/uXjVHT1aqsA=)

</div>

## Objective

Sunstone has 50+ partner colleges, ~20,000 students, and Pay-After-Placement (tuition = 10× monthly salary). Every unplaced student is direct revenue loss plus refund. The product replaces CGPA with a per-job Employment Readiness Score built from each college's actual recruiter history.

Four levers move at once:

- **Placement rate ↑** — 5pp lift ≈ **₹75 Cr**
- **Salary at placement ↑** — 20% lift ≈ **₹140 Cr** (compounds via 10×)
- **Outbound recruiter-ops cost ↓** — recruiters come inbound; the outbound team shrinks
- **Placement-ops cost ↓** — coordinator Excel work moves into autonomous pipelines

No other roadmap item pulls all four together.

## Problem

Three sides have moved away from each other. Colleges measure CGPA + attendance. Recruiters stopped trusting those signals two years ago. Students stopped engaging long before that — attention span on passive content is under 8 seconds and ChatGPT is open on the other tab.

- CGPA, course completion, attendance — none capture what recruiters now want: shipped projects, peer feedback, growth across four years
- AI made it worse — screens resumes before humans, gives every student the same generic output, killed the entry-level generalist jobs Tier 2/3 cohorts defaulted into
- Cross-stream ambition is normal — ECE wants PM, BBA wants Data Science, Mech wants SWE — and the college has no path, no peer reference, no curriculum for it

Students look at IIT/BITS closing those roles, decide they can't compete, and silently disengage. The mass outcome: UPSC prep, more studies, or any job that pays. For Sunstone this is direct money loss — roughly ₹75–140 Cr a year sits in this gap.

## Solution

A career growth system where the path comes from the college's own placement history, not a generic job ladder. One product, three surfaces — student gets a daily quest, Sunstone gets a multi-campus operating console, recruiter gets a verified credential that lands in their existing hiring tools.

### For the student

A path built around where they are, where they want to go, what their college actually places into.

- Quest tree per student — college recruiter history + starting semester + target role + skill gaps feed the path. Foundation first (Excel, SQL, Power BI, AI tools), then branched by role with alumni stories, fit-check questions, and an alignment output ("you fit 65%, gap Y, alternatives at Z%")
- Main quest = college-supported roles. Side quest = aspirational with brutal-honesty modal ("PM is great. Your college doesn't get PM recruiters. You're walking this alone."). Switching paths doesn't reset progress
- One screen, one task a day. Peer comparison scoped to placed seniors at their own college. Variance mixes hard / easy / free days — skipping moves the placement date visibly, no shame
- Real cash rewards on milestones, densest in resume-building where most students quit by Month 2
- Smart Portfolio auto-builds; Dynamic Resume regenerates per role and retunes 7–14 days before a known recruiter visits campus
- Continuous Job Matching — experiential in Y1–2, paid internships in Y3, full-time in Y4. Recruiter Relationship Manager auto-closes ghosting at Day 14
- Counsellor Connect auto-triggers on 7+ skipped days or 10+ Score drop. Verified Credential URL travels with them to any recruiter funnel

### For Sunstone

The same student activity becomes one place to run placements across all 50+ colleges — what today lives in 50 Excel files.

- Four data pipelines — quest activity (real-time), LMS academic (daily batch), NPS + counsellor sentiment, per-job Score + verified outcomes
- Coordinator screen — weekly at-risk list with reason inline, one-click counsellor referral, intervention tracker. Roughly 60% of Excel time disappears
- HQ dashboard — 50+ campus tiles, 4-pipeline scorecard per tile, drill-down to student. "How is the quarter tracking?" answered in 5 minutes, not 3 days
- Chatbot over the consolidated relational DB — plain-English query ("show me Sem 5 ECE at JECRC, 7+ skip days, 10+ Score drop") → ranked list. Replaces SQL + Excel mining
- Quest content AI-generated, human-reviewed before students see it. SLA <48 hr; new generation pauses if the queue backs up
- Outcomes recorded from three sources (ATS webhook + student + coordinator) — Score updates only on 2-of-3 agreement; conflicts quarantined
- Every Score change, every access, every formula version logged and immutable

### For the recruiter

A signed credential that travels into the recruiter's hiring funnel. No signup, no new tool.

- One public link per student per job. Click from the resume → Sunstone Verified seal, Score with confidence band, 3–5 evidence highlights, tailored resume. No login
- Anti-tamper signature. Fakes fail to verify. Student switches off in <60 seconds
- ATS plug-in for Workday, Greenhouse, Naukri, Lever, Zoho. Sunstone applicant's record gets Score badge + evidence inside the recruiter's own hiring tool within 60 seconds. Match accuracy ≥99%
- Optional Lookup Tool — verify any credential URL without signing up
- Outcomes flow back through 3 channels — Score sharpens with every cohort

### What all three get from one engine

Same engine builds the student path, gives Sunstone one place to run placements, outputs the credential recruiters trust. No separate tools, no duplicate data entry, no second-side onboarding. Data + colleges + money model in one company — no other Indian player has this combination.

## User Journey

End-to-end branching flow. Student journey from sign-up through onboarding, quests, portfolio, resume tailor, recruiter application — then the three swim lanes (recruiter / Sunstone / student) converge at Outcome Verification, which feeds the Score recalibration loop.

<div class="flowchart-wrap">
<img src="flowchart.svg" alt="Sunstone user journey flowchart" />
</div>

Live editable version: [miro.com/app/board/uXjVHT1aqsA=](https://miro.com/app/board/uXjVHT1aqsA=)

## Design Tradeoffs

**For students — stickiness is the existential question.** YouTube, LeetCode, social life all compete for attention. Real cash rewards (not badges), 10% planned free days, cadence by year (opt-in Y1–2, weekly Y3, daily Y4), one screen / one task, peer comparison scoped to own college, brutal-honesty side quests, no parental dashboards or streak shame.

**For Sunstone — built for professionals, not consumers.** Per-college quest trees (not generic content), AI-generated content with mandatory human review (not auto-publish), 2-of-3 outcome verification before any Score recalibration, no celebratory or motivational internal UI. Fast, honest, out of the way.

**For the recruiter — credential bureau, not hiring tool.** Credential travels into existing ATS, no signup. Verify-only, no browsing. Public Score URL over login-gated. Score lands as a badge in their candidate record, not as a sortable column.

## Market Sizing, Beachhead & Projected Impact

### TAM

- India higher education: ~4.3 crore students (AISHE 2021–22), ~3.4 crore at UG level
- Engineering alone: 12.5 lakh B.Tech seats filled in 2024–25 across 4,000+ AICTE colleges — where Sunstone's quest model maps directly
- Tier 2/3 placement rate: 50–75% with ₹3–8 LPA packages, vs 85–95% and ₹8–25 LPA at Tier 1. The gap is exactly what the Score is built to close
- India EdTech market: ~$10 Bn today, ~$30 Bn by 2030. Career & placement tech is the fastest-growing slice
- Sunstone today: 50+ partner colleges, ~20,000 students on PAP, 200+ recruiters empanelled. Data + distribution + money model in one company — no other Indian player has this combination
- Headroom: Sunstone is in ~50 of 4,000+ engineering colleges. 5–10% network expansion over 3–5 years makes this the default placement spine for Tier 2/3 India

### Beachhead

**Phase 1 — Tier 2/3 Sunstone students chasing cross-stream careers (now).** ECE wanting PM, BBA wanting Data Science, Mech wanting SWE. Most demoralised by IIT/BITS comparison; cohort whose placement gap directly hits Sunstone's revenue. High word-of-mouth velocity once one cohort lands placements through the credential. Win here first.

**Phase 2 — Recruiters (Year 2).** Once 2–3 partner recruiters publicly hire through the credential, the recruiter side opens. Target — hiring managers at Indian startups and mid-size companies tired of resume keyword games. Not the beachhead — the unlock that makes the business defensible.

### Projected Impact

Tuition = 10× monthly salary. Math on the current 20,000-student base.

| Lever | What changes | Year-1 impact |
|---|---|---|
| Placement rate ↑ | 5pp across the network | ≈ **₹75 Cr** more tuition |
| Salary at placement ↑ | 20% lift on average | ≈ **₹140 Cr** (compounds via 10×) |
| Outbound recruiter cost ↓ | Recruiters come inbound; outbound team shrinks | Direct OPEX cut |
| Placement-ops cost ↓ | Coordinator Excel work → autonomous pipelines | Same team handles 2–3× more students |

**Sources:** [AISHE 2021–22](https://aishe.gov.in/aishe-final-report/) · [AICTE 2024–25](https://www.aicte-india.org/bureaus/approval/approal-process-2024-25) · [Statista — India EdTech](https://www.statista.com/statistics/1278197/india-edtech-industry-value/) · [Sunstone PAP](https://sunstone.in/)

## Features — What We Built

End-to-end real for one user; honest about prototype vs aspiration.

### For the student

Full loop shipped. Pipes are real; polish is uneven.

- Real flow — Supabase auth → growthspace creation → 16-question onboarding → LLM skill rater → Score engine → milestone planner → quest gen (lesson + scorecard + task + reflection per quest) → daily Pulse → submit with reflection + self-difficulty → SkillEvent → SkillRating recompute → Score updates → next quest
- Smart Portfolio auto-fills from every questionnaire answer, every quest output, every external import (GitHub / Coursera stub today)
- Dashboard, Today's Task page, Quests list, Portfolio, Settings — all rendered in the Bento design system (royal blue + rust accents, white surfaces, Inter typography). Skill Ladder shows rating + level threshold per skill
- **Honest limits.** Quest content quality is uneven without fine-tuning. File-upload on submission stubbed. Mocks not wired. Score formula v2 — calibration vs real placements is V2 work

### For Sunstone

Designed; partially wired. Vision is the chatbot over the consolidated relational DB.

- Four pipelines designed. Engagement + Employability wired in V1; Academic + Happiness scoped, not wired
- Plain-English chatbot query → ranked list with trigger reasons; auto-generated campus reports for HQ. V1 has the data; the chatbot itself is the next slice
- Coordinator console + Multi-campus dashboard wireframed in Stitch, designed against Priya (campus coord) + Rakesh (HQ lead) personas
- Quest Generation Model with mandatory HITL review queue. Eval gates: factuality ≥95%, hallucination <2%, reviewer agreement ≥90%, SLA <48 hr
- **Honest limits.** Dashboard wireframed not yet in the live app. Drift monitoring + DPDP audit designed in PRD, not wired. Full chatbot is V2

### For the recruiter

Smallest in code, biggest in leverage.

- Per-job-specific Score — same student is 90 for PM and 10 for SWE on the same evidence. Live in V1; surfaced on the student dashboard
- Dynamic per-stage Score update (designed for V1.x) — Score updates after each interview round / test result, so round-2 shortlisting is on a Score that reflects what the recruiter has actually seen
- Verified Credential URL — signed, anti-tamper, consent-revocable in 60s. Designed and routed; public page is V1.x
- ATS Enrichment — Workday in V1, then Greenhouse / Naukri / Lever / Zoho in V1.x. Match accuracy held above 99%
- **Honest limits.** Credential URL not yet a public route. ATS enrichment is V1.x — depends on partnerships. Dynamic per-stage update needs outcome-capture infra (partially wired)

## Tradeoffs

**Fine-tuning the LLM is critical.** V1 runs base Llama 3.1 70B with a 2000-word system prompt + 29-chunk RAG corpus. The model drifts run-to-run — ban "hypothetical" → it invents internal company data. Output style is inconsistent. Voice cannot be locked onto Sunstone's pedagogy. V2 — fine-tune Llama 3.1 8B on 200–500 hand-curated quests, deploy on Together AI. Inference prompt drops to ~100 words, cost drops 5–10×, drift falls dramatically. Deferred because dataset curation is 1 week of work.

**Score-to-recruiter partiality.** Any shortlisting signal discriminates. Ours is *less arbitrary and more recoverable* than CGPA + college tier + resume keywords. We do not ship Score as a sort key — the credential page shows evidence first, Score as confidence-banded context. ATS gets it as a badge, not a leaderboard column. Formula audited quarterly for demographic skew; false-negative tracking feeds back into the next formula version. We cannot eliminate partiality; we claim our signal is structurally less biased and lets the student improve it in weeks instead of years.

**Cold start for late joiners.** A Sem 7 student onboarding with no Sunstone footprint runs bulk external import first — GitHub, LeetCode, internship LORs, hackathon certificates. Diagnostic quests convert claimed skill into verified rating in 30 min. Placement-Year Mode auto-prioritises highest-ROI quests on skill gaps. They don't start at zero.

**LLM hallucination and non-determinism.** Confidence is part of every rating, so low-confidence noise can't move the Score much. HITL on all generated quest content — no silent auto-publish. Multi-event recompute dilutes any single bad rating. Drift monitoring (KS-test) catches systemic shifts. Student contest path on every rating. Versioned formula + one-click rollback.

**Quest selection = streak-broken FIFO.** V1 picks the first AVAILABLE quest in `orderInMilestone`, with a no-3-in-a-row same-difficulty rule. V2 — variance-ratio planner that reads recent submission scores, time-of-day, exam calendar, recovery-from-failure signals. Deferred until submission grading + calendar integration give the planner something to optimise against.

## AI Evals

Each AI component has its own eval pipeline gating model version promotion. No AI feature ships at network scale without passing.

### Eval scope per component

| Component | Golden set | Acceptance gate |
|---|---|---|
| Skill Rater | 200 hand-labelled (questionnaire + portfolio → rating per skill) | Accuracy ≥85%, hallucination <1%, Brier ≤0.15 |
| Quest Gen | 50 reference quests across 3 branches, 6-dimension graded | Structural completeness 100%, 0 hypothetical-violations, LLM-judge score ≥4/5, reviewer agreement ≥90% |
| Score Engine | Historical SkillRatings + verified outcomes | Predictive correlation ≥0.6, no significant demographic skew, false-negative rate <10% |
| RAG Retrieval | 30 query → expected-chunk-set mappings | Recall@5 ≥90%, Precision@5 ≥70%, MRR ≥0.7 |
| Outcome Capture | 50 historical outcomes manually verified | Match accuracy ≥99%, zero false-verifications in adversarial test |

### Launch phasing

No AI feature ships to 20,000 students on Day 1. Five phases, each gated on the previous.

| Phase | Scope | Duration | Gate |
|---|---|---|---|
| 0. Dev | Synthetic + golden set only | Until gates met | Eval thresholds pass |
| 1. Internal shadow | New runs alongside production; only old's output ships | 7–14 days | Shadow comparison within tolerance |
| 2. Pilot cohort | One college, ~50 students, heavy monitoring | 14 days | Zero rollback triggers + reviewer agreement ≥90% |
| 3. Single campus | One full partner campus (~400 students) | 30 days | No drift breach + predictive correlation holds |
| 4. Network | All 50+ partner colleges | Ongoing | Per-cohort eval continues |

### Shadow mode

New model / formula version runs alongside current production; both produce outputs, only the production version is surfaced. Promote when new version beats old on the golden set AND tracks within tolerance on real students.

- **Skill Rater shadow:** new model rates the same student; ratings + confidence compared. Promote if within 0.1 of old on a 200-student holdout AND golden-set accuracy improves ≥5pp
- **Quest Gen shadow:** new prompt/model generates quests for the same milestone; old's quests ship to students via HITL; new's quests go to a separate reviewer pool. Promote if new HITL approval rate ≥5pp better AND structural compliance ≥95% AND hypothetical-violation rate 0%
- **Score Engine shadow:** new formula computes Score in parallel; old's Score shown. Promote only after one cohort of outcome data — new must show ≥0.05 correlation improvement AND zero demographic skew vs old
- **RAG shadow:** new corpus / retrieval logic returns chunks alongside the production query; compare top-5 overlap. Promote if recall improves AND precision does not drop >10pp

### Rollback triggers

Automated (instant flip): hallucination rate >2% in any 24-hr window · KS-drift >0.15 vs baseline · HITL rejection >30% over last 100 reviewed items · demographic skew p<0.01 over last 500 outputs · HTTP error rate to LLM provider >10% over 5 min.

Manual (within 1 hr): 3+ student complaints on the same failure mode · senior reviewer flags systemic wrongness · recruiter-reported false-positive on a credential · predictive correlation drops below 0.5 on last 100 outcomes · legal/DPO flags formula bias finding.

Every rollback fires an incident ticket with the trigger that fired, affected user count, auto-collected last 100 outputs of the failing version, and recommended next step. The rolled-back version cannot promote again without addressing the trigger.

## Success Metrics

### North Star

**Year 1** — Verified credentials created per cohort. Directly measurable. Tracks whether the core loop is completing. Leading indicator of placement outcomes.

**Year 2+** — Verified placements per quarter via Sunstone credentials. Not measurable in Year 1. Promotes to North Star once the recruiter side has signal.

### Supporting

| Layer | Metric | Healthy threshold |
|---|---|---|
| Acquisition | Onboardings per cohort | ≥80% of enrolled |
| Activation | Onboarding completed in 24h | ≥70% |
| Engagement | 7-day quest completion | ≥40% |
| Quality | HITL approval rate | ≥85% |
| Quality | Peer verification participation | ≥30% of portfolio items |
| Score | Score lift per quarter per active student | +8–12 points |
| Score | Predictive correlation with outcomes | ≥0.6 |
| Recruiter | ATS enrichment match accuracy | ≥99% |
| Outcome | Verified placements per cohort | Cohort-over-cohort lift ≥5pp |
| Outcome | Salary at placement vs baseline | +15–20% |
| Operations | At-risk-to-counsellor lag | <48 hrs |
| Operations | Coordinator Excel-time saved | ≥20 hrs/week per coord |

### Watch above all else

Cohort 1: **onboarding completion + 7-day quest completion**. The Score, the portfolio, the credential — none of it exists if students don't start and don't return.

Cohort 2+: **predictive correlation between Score and verified outcomes**. If the Score doesn't correlate with who actually gets placed, the recruiter trust thesis breaks and the credential becomes a vanity badge.

Every cohort: **HITL queue health**. Once HITL backs up, content generation auto-pauses, students run out of quests, completion crashes. The queue is the load-bearing wall.

## Appendix — Glossary

| Term | Meaning |
|---|---|
| **Employment Readiness Score** | A 0–100 per-job-role number for each student. Computed as `Σ (rating × confidence × role-weight)` across the role's expected skills. Dynamic — updates on every quest, peer verification, external import, interview-stage outcome |
| **Pulse** | Single-screen daily view. One task, recent progress, peer benchmark, Score trend. Cadence opt-in in Y1–2, weekly Y3, daily Y4 |
| **Smart Portfolio** | Auto-aggregated evidence layer per student. Every quest output, peer rating, external import, certificate — role-tagged, time-stamped, peer-verifiable |
| **Verified Credential** | Signed public URL per student per job role. Sunstone Verified seal + Score with confidence band + 3–5 evidence highlights + tailored resume. Anti-tamper via Ed25519 signature |
| **Quest tree** | Full sequence of quests a student walks. Per-college, per-role, per-skill-level — built from the college's actual recruiter history |
| **Main vs Side quest** | Main = roles the college actually recruits for. Side = aspirational roles, opened with a brutal-honesty modal |
| **Variance logic** | Quest cadence mix — ~50% medium, 25% hard, 15% easy, 10% free. Designed against burnout, not attendance |
| **HITL (Human-In-The-Loop)** | Every AI-generated quest passes mandatory human review before students see it. SLA <48 hrs; backlog auto-pauses generation |
| **RAG (Retrieval-Augmented Generation)** | Quest gen retrieves relevant chunks from a corpus (frameworks, rubrics, approved-quest exemplars) and injects them into the LLM prompt for grounding |
| **Pipeline** | One of four data streams Sunstone consolidates — Engagement, Academic, Happiness, Employability |
| **2-of-3 outcome verification** | A placement outcome counts as verified only when at least 2 of 3 sources agree — coordinator + student + ATS webhook. Single-source = tentative; conflict = quarantined |
| **Drift detection** | KS-test on every pipeline against cohort baseline. Threshold >0.15 → alert + version freeze |
| **Shadow mode** | New model / formula version runs alongside production; both produce outputs, only production is surfaced. Used to compare new vs old before promoting |
| **Cold start** | A Sem 7 student joining late with no Sunstone footprint. Handled via bulk external import + diagnostic quests + Placement-Year Mode |
| **Score formula version** | The Score formula is versioned. Every change has the version attached. Promotion requires shadow mode + predictive-validity gates |
