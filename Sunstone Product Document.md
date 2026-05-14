# Sunstone Employment Readiness — Product Document

## Objective

Sunstone already has the three things that make this work — 50+ partner colleges, around 20,000 students, and a money model (Pay-After-Placement) that loses money if students don't get placed. Data, distribution, and a direct reason to care, all in one company. No other Indian player has this combination.

The product replaces CGPA with a new signal recruiters can actually trust. The signal is built per student, tied to the job they want, and shown in three places:

- The student sees it on their daily screen
- The placement team sees it on their console
- The recruiter sees it on a verified link they can open in one click

It uses data Sunstone already collects (grades, attendance, feedback, placement records) plus one new stream — what the student does in the daily quest. Nothing else needs to be brought in.

This moves four numbers at the same time:

- **Placement rate up.** A 5-point lift across the network is worth around ₹75 Cr (tuition is 10× monthly salary).
- **Salary at placement up.** A 20% lift is worth around ₹140 Cr.
- **Cost of finding recruiters down.** Better students bring recruiters in by themselves. The outbound recruiter team becomes a smaller line.
- **Cost of placement ops down.** Manual Excel work moves into the system. The same team handles more students as the network grows.

No other product on Sunstone's roadmap moves all four at once.

---

## Problem

Three sides have moved away from each other.

College measures CGPA and attendance. Recruiters stopped trusting those signals two years ago. Students stopped engaging with classes long before that — their attention span on passive content is under 8 seconds, and ChatGPT is open on the other tab while the lecture plays.

- CGPA, course completion, attendance — none of it captures what recruiters now want: projects shipped, problems solved, peer feedback, growth across four years
- AI made it worse — it screens resumes before humans, gives every student the same generic output, and killed the entry-level generalist jobs that Tier 2/3 cohorts used to default into
- Cross-stream career ambition is now normal — ECE wants PM, BBA wants Data Science, Mech wants SWE — and the college around them has no path, no peer reference, no curriculum for it

The college around them still assumes they will take their stream's default job. There is no path inside the system for the career they actually want. They look at IIT and BITS students closing those roles, decide they can't compete, and silently disengage. For Sunstone this is direct money loss — every unplaced student is revenue loss plus refund, around ₹75–140 Cr a year sitting in this gap.

---

## Solution

A career growth system where the path comes from the college's own placement history, not a generic job list. One product, three sides — the student gets a daily quest, Sunstone gets one place to run placements across all colleges, the recruiter gets a verified credential that opens inside their existing hiring tools.

### For the student

A path built around them. Where they start, where they want to go, what their college actually places into — all of it feeds the quest tree.

- The path is built per student — college's past recruiters, starting semester, target job, current skill level, and gaps. Foundation first (Excel / SQL / Power BI / AI tools), then it branches by job with alumni stories, short fit-check questions, and a one-line read on how close they are to the target role
- Main quest = jobs their college actually hires for. Side quest = the dream job their college doesn't recruit for, with a clear honesty note ("PM is great. Your college doesn't get PM recruiters. You're walking this alone."). Switching paths does not reset their progress
- One screen, one task a day. Peer comparison stays inside their own college, so they see how their placed seniors did — not an unreachable IIT/BITS bar
- A mix of hard, easy, and free days. Skipping shows the placement date moving — no shame, just the math
- Real money rewards on milestones, biggest during the resume-building stretch where most students quit by Month 2
- Portfolio fills itself as they work — every quest output, peer rating, and external certificate auto-tagged. Resume rebuilds per job, and rebuilds again 7 to 14 days before a known recruiter visits campus
- Real jobs surface as they go — experiences in Year 1–2, paid internships in Year 3, full-time in Year 4. Applications track themselves; Day 5 and Day 10 nudges go out; Day 14 with no reply is auto-closed as "rejected, move on"
- If a student goes 7 days quiet or the Score drops 10+ points, the counsellor is auto-connected. In Sem 7 the daily mode kicks in with mock interviews. Their verified credential is a single public link they can share anywhere

The student does not pick from a menu of courses. They walk a sequenced path built around them, with real closure at every dead end.

### For Sunstone

The same student activity becomes one place to run placements across all 50+ colleges — what today lives in 50 Excel files.

- Four data streams in one platform — daily quest activity, grades and attendance from the college LMS, student happiness and counsellor feedback, and placement outcomes
- Placement coordinator's screen — weekly list of students at risk with the reason next to each name, one click to send to a counsellor, every intervention tracked. Roughly 60% of their Excel time disappears
- HQ dashboard — 50+ campus tiles, a quick health score per campus, drill down to a single student. CEO asks how the quarter is going — answer in 5 minutes, not 3 days
- Quest content (lessons, scorecards, alumni stories) is written by AI but reviewed by a human before students see it. Review SLA under 48 hours; if the queue backs up, new content pauses. No silent auto-publishing
- Placements record themselves from three sources — coordinator, student, and the recruiter's hiring tool. Score updates only when at least 2 of 3 agree; conflicts go to a manual queue
- Every Score change, every data access, every formula version is logged and cannot be edited later. Right-to-erasure cascades across all pipelines

The internal system is not a separate dashboard. It is the same engine students use, shown through the view placement teams need.

### For the recruiter

A signed credential that travels into the recruiter's hiring funnel. No signup. No new tool to learn.

- One public link per student per job. Click it from the resume → see Sunstone Verified seal, the Score with context, 3 to 5 evidence items, and the tailored resume. No login
- Signature on every credential — fakes fail to verify. Student can switch it off in under 60 seconds if they want it hidden
- ATS plug-in for Workday, Greenhouse, Naukri, Lever, Zoho. When a Sunstone student applies through the recruiter's normal channel, the Score and evidence summary land inside the recruiter's own hiring tool within 60 seconds. Match accuracy held above 99%
- Optional lookup page — recruiter can verify any credential URL without signing up. Signing up unlocks searching by student name and setting up ATS plug-ins
- Placements get reported back through three channels (ATS, student, coordinator). Score only updates when at least 2 of 3 agree. Over time the signal gets sharper and recruiter trust grows on its own

The recruiter does no extra work and signs up for nothing — and still gets a far stronger signal than CGPA or resume keywords on every Sunstone applicant.

### What all three get from one system

One engine — builds the student's path, gives Sunstone one place to run placements across colleges, and outputs the credential a recruiter trusts. No separate tools, no duplicate data, no second-side onboarding. Sunstone is the only Indian company with the data, the colleges, and the money model in one place. That is why this works here and nowhere else.

---

## User Journey

Full branching flow — student journey from sign-up to verified placement, with Sunstone-side evaluation and Recruiter-side verification converging at Outcome Verification.

🔗 **Miro board:** https://miro.com/app/board/uXjVHT1aqsA=

---

## Design Tradeoffs

The deliberate calls we made — what we picked and why.

### For the student

Stickiness is the existential question. The student already has YouTube, LeetCode, a social life. Sunstone has to be what those can't.

- Real cash rewards, not badges or points
- 10% planned free days in the mix — students have lives, daily forced grind kills them by Month 2
- Cadence by year — opt-in in Y1–2, weekly Y3, daily Y4
- Peer comparison scoped to own college, never IIT/BITS — benchmark has to be winnable
- No parental dashboards, no streak shame, no surveillance — a product students tell friends about, not hide from

### For Sunstone

The internal product is for professionals running placements at scale, not consumer UX.

- Per-college quest trees, not generic content — generic is what YouTube does for free
- AI-generated content with mandatory human review on every item — quality has to survive legal review
- 2-of-3 outcome verification before any Score recalibration — keeps the Score honest
- No celebratory or motivational UI — fast, honest, out of the way

### For the recruiter

The recruiter surface is a credential bureau, not a hiring tool. The recruiter never has to onboard.

- Credential URL travels into the recruiter's existing funnel — no signup
- ATS enrichment plugs into Workday / Greenhouse / Naukri / Lever / Zoho
- Verify-only, no browsing — recruiters cannot roam the student database
- Public Score over login-gated — credential has to function as a recognisable signal at scale

---

## Business Impact, TAM & Beachhead

### TAM

- India has ~4.3 crore students in higher education (AISHE 2021–22). About 3.4 crore are undergrads — the absolute ceiling.
- Engineering alone has 12.5 lakh B.Tech seats filled in 2024–25, across 4,000+ AICTE-approved colleges. This is where Sunstone's quest model maps most directly.
- Tier 2/3 students place at 50–75% with ₹3–8 LPA packages — versus 85–95% and ₹8–25 LPA at Tier 1. The gap is exactly what Sunstone's Score is built to close.
- India's edtech market is ~$10 Bn today, projected ~$30 Bn by 2030. Career and placement tech is the fastest-growing slice.
- Sunstone today: 50+ partner colleges, ~20,000 students on Pay-After-Placement, 200+ recruiters already empanelled. Data, colleges, and money model — all in one company. No other Indian player has this combination.
- Headroom: Sunstone is in ~50 of India's 4,000+ engineering colleges. A 5–10% network expansion over 3–5 years makes this the default placement spine for Tier 2/3 India.

### Beachhead

**Phase 1 — Tier 2/3 Sunstone students chasing cross-stream careers (now).** ECE wanting PM, BBA wanting Data Science, Mech wanting SWE. They are the most demoralised by IIT/BITS comparisons and the cohort whose placement gap directly hits Sunstone's revenue. Active on LinkedIn, Reddit, Discord — high word-of-mouth velocity once one cohort lands placements. Win here first; without a strong student base, there is nothing to show recruiters.

**Phase 2 — Recruiters (Year 2).** Once 2–3 partner recruiters publicly hire through the credential, the recruiter side opens. Target: hiring managers at Indian startups and mid-size companies tired of resume keyword games. They are not the beachhead — they are the unlock that makes the business defensible.

### Projected Impact

Tuition = 10× monthly salary at placement. Math on the current 20,000-student base.

| Lever | What changes | Year-1 impact |
|---|---|---|
| Placement rate ↑ | 5 points across the network | ≈ **₹75 Cr** more tuition |
| Salary at placement ↑ | 20% lift in average salary | ≈ **₹140 Cr** more tuition (compounds via 10×) |
| Outbound recruiter cost ↓ | Recruiters come inbound; outbound team shrinks | Direct OPEX cut |
| Placement-ops cost ↓ | Coordinator Excel work moves into the system | Same team handles 2–3× more students |

No other product on the roadmap moves all four at once.

**Sources:** [AISHE 2021–22](https://aishe.gov.in/aishe-final-report/) · [AICTE 2024–25](https://www.aicte-india.org/bureaus/approval/approal-process-2024-25) · [India EdTech Outlook (Statista)](https://www.statista.com/statistics/1278197/india-edtech-industry-value/) · [Sunstone PAP](https://sunstone.in/)

---

## Features — What We Built

Honest scope. End-to-end real for one user; not yet polished for the next 19,999.

### For the student

The prototype we shipped covers the full student loop — signup, onboarding, questionnaire, Score, plan, daily quest, submit, Score updates. The pipes are real. The polish is uneven.

- **Real end-to-end flow.** Supabase auth → growthspace creation → 16-question onboarding → LLM skill rater reads answers against the role's expected skills → P3 Score engine computes a per-job Score → milestone planner generates a 3-phase plan → quest gen produces the first 15 quests with lesson + scorecard + task + reflection → daily Pulse surfaces one task → student submits with reflection + self-rated difficulty → SkillEvent inserts → SkillRatings recompute → Score updates → next quest selected
- **Smart Portfolio auto-fills** from every questionnaire answer (cleaned from raw JSON to human prose), every quest output, every external import (stub today, GitHub / Coursera coming next)
- **Dashboard, Today's Task, Quests list, Portfolio, Settings** all rendered with the Bento-style design system (royal blue + rust accents, white surfaces, Inter typography). Skill Ladder UI shows current rating + level threshold per skill, sorted by gap
- **Honest limits.** Quest content quality is uneven — the LLM drifts without fine-tuning, particularly for roles outside Product Manager. File-upload on quest submission is a stub. Mock interviews not wired yet. The Score formula is v2 (deterministic, confidence-weighted) — calibration against real placement outcomes is V2 work

![Student — Sunstone Career Dashboard](prototypes/student-career-dashboard.png)

### For Sunstone

The internal layer is designed; partially wired in V1. The vision is what changes the operating model — a chatbot over a consolidated relational DB, so coordinators stop opening Excel and HQ stops waiting 3 days for reports.

- **Four data pipelines designed.** Engagement (real-time stream from quest activity — wired in V1), Academic (LMS daily batch — designed), Happiness (NPS + counsellor — designed), Employability (Score outputs + verified outcomes — real in V1). Goal: one consolidated relational DB feeding everything else
- **Chatbot over the data.** Vision is plain-English query — "show me Sem 5 ECE students at JECRC who skipped 7+ days last week and dropped 10+ Score points" → ranked list with trigger reasons. Auto-generates campus-specific reports for HQ. This is the surface that replaces Priya's Excel work. V1 has the data, the dashboard is wireframed, the chatbot is the next slice
- **Coordinator console + Multi-campus dashboard wireframed in Stitch**, designed against real personas (Priya the campus coordinator, Rakesh the HQ lead). At-risk list ranked, one-click counsellor referral, intervention tracker, drill-down from campus → cohort → student
- **Quest Generation Model with HITL review queue.** F5 designed end-to-end with eval gates (factuality ≥95%, hallucination <2%, reviewer agreement ≥90%, SLA <48 hr). V1 runs single-reviewer; full HITL queue with multi-reviewer + auto-pause is V1.x
- **Honest limits.** Multi-campus dashboard exists in Stitch, not yet in the live app. Drift monitoring + DPDP audit view designed in PRD, not wired in V1. The relational-DB consolidation + chatbot is the headline V2 lift

![Sunstone — Multi-Campus Dashboard (HQ view)](prototypes/sunstone-multi-campus.png)

### For the recruiter

The credential bureau side is the smallest in V1 by code, the biggest by leverage. Score lands inside the recruiter's existing funnel — not as a sortable number, but as a per-job confidence-banded signal that updates after every interview stage.

- **Per-job-specific Employment Readiness Score.** Same student gets 90 for PM and 10 for SWE on the same evidence, because the Score reads the portfolio against the role's actual skill weights. Generated live in V1 from real SkillRating data; surfaced today on the student dashboard
- **Dynamic per-stage Score update (design).** The Score in V1 updates on questionnaire / quest completion / peer verification / external import. In V1.x it also updates after each recruiter interaction — screening result, interview feedback, test score — so shortlisting at round 2 is on a Score that reflects what the recruiter has actually seen, not the static resume signal. This is the recruiter's killer feature
- **Verified Credential URL (designed).** Signed public URL per student per job role with Ed25519 anti-tamper; Sunstone Verified seal + Score with confidence band + 3–5 evidence highlights + tailored resume link. Consent-revocable in under 60 seconds. Designed and routed; the public page is V1.x
- **ATS Enrichment (designed).** Workday in V1, then Greenhouse / Naukri / Lever / Zoho in V1.x. Sunstone applicant's record gets Score badge + evidence summary inside the recruiter's existing ATS within 60 seconds of application. Match accuracy held above 99%
- **Honest limits.** Credential URL is designed but not yet a public route — student dashboard exposes the Score internally. ATS enrichment is V1.x — depends on partnerships. Dynamic per-stage update requires outcome-capture infra (2-of-3 verification with ATS webhook + student self-report + coordinator submission) — partially wired in V1

![Recruiter — Verified Credential / Smart Portfolio view](prototypes/recruiter-smart-portfolio.png)

---

## Tradeoffs

Engineering and product compromises we made for V1. Each one = what we picked, why, what we lose, what V2 fixes.

### 1. Why fine-tuning the LLM is critical

V1 runs base Llama 3.1 70B via OpenRouter with a 2000-word system prompt + 29-chunk RAG corpus. It works. It does not scale.

- Base model has no structural memory of Sunstone's pedagogy. Every call re-injects the full prompt — slow, expensive, drift-prone
- The model drifts run-to-run. Ban "hypothetical" → it invents fake internal company data. Patch one drift → another appears. Prompt engineering is firefighting
- Output style is inconsistent. Same prompt produces high-quality and low-quality quests in two consecutive runs
- Voice cannot be locked. Project-Ashwini mentor tone requires hundreds of curated examples baked into weights, not bolted onto a prompt

V2: curate 200–500 hand-written Sunstone quests (full lesson + scorecard + task + reflection in the actual voice). LoRA fine-tune Llama 3.1 8B locally on MLX, deploy on Together AI. Inference prompt drops from 2000 words to 100. Cost drops 5–10×. Structure, voice, constraints baked into weights — drift falls dramatically.

Why deferred: 1 week of dataset curation we don't have today.

### 2. Score-to-recruiter partiality

Any shortlisting signal discriminates by definition. The honest question is whether ours is *less arbitrary and more recoverable* than what recruiters use today.

- Today recruiters shortlist on CGPA + college tier + resume keywords. Heavily correlated with privilege, not improvable in months, opaque to the student
- Sunstone Score is per-job, evidence-backed, transparent (every input is shown), improvable in weeks, dynamic across interview stages
- We do not ship Score as a sort key. The credential page shows evidence first, Score as confidence-banded context. ATS enrichment lands the Score as a badge next to the candidate, not as a sortable column in the recruiter's pipeline
- Formula audited quarterly for demographic skew. If a sub-group is systematically under-rated, the formula gets fixed, not the students
- False-negative tracking: students with low Score who succeed at interviews elsewhere feed back into the next formula version

V2: predictive-validity gates from the Architecture doc — ≥0.6 correlation with verified placement outcomes, calibration breach monitoring, demographic skew alerts. Requires one cohort of real placements to bootstrap.

Honest acknowledgment: we cannot eliminate partiality. We claim less arbitrary, more recoverable, less correlated with privilege than the status quo.

### 3. Cold-start for late joiners

A Sem 7 student joining in placement season has near-zero Sunstone footprint. The system must not punish them for joining late.

- Onboarding for late joiners runs bulk external import first — GitHub, LeetCode, Codeforces, Kaggle, internship LORs, hackathon certificates. Takes ~5 minutes
- LLM rater reads all imports + questionnaire together. Confidence is set per-source — peer-verified internship = high confidence, self-claim with no proof = low confidence
- Diagnostic quests convert claimed skill into verified rating in 30 min. "I know SQL" → 30-min auto-graded test → instant high-confidence SQL rating
- Placement-Year Mode (Sem 7) auto-prioritises highest-ROI quests for skill gaps the resume is thin on. No general grind
- Mocks + tailored resume + Recruiter Tailor activate in Sem 7 — the placement-season toolkit, not the Year 1 quest tree

Honest limit: a late joiner with no external work and no platform engagement will still score low. We do not pretend otherwise. The credential page is honest about evidence thinness via the confidence band.

### 4. LLM non-determinism and hallucination

The LLM enters in two places — skill rater and quest gen. Both can hallucinate. We do not pretend they cannot.

- **Confidence in every rating.** LLM emits rating × confidence. Score formula multiplies by confidence. One hallucinated high rating with low confidence does not move the Score meaningfully
- **HITL on quest content (F5).** Every quest passes mandatory human review before publishing. SLA <48 hr; if the queue backs up, new content generation auto-pauses. No silent auto-publish under any condition
- **Multi-event Score recompute.** A single bad rating gets diluted by quest completions + peer verifications + external imports + recruiter outcomes over time
- **Drift monitoring (F8).** KS-test against cohort baseline. If the LLM starts rating systematically higher or lower, alerts fire with runbook links. Model version frozen pending investigation
- **Student contest path.** Every rating shows its evidence and reasoning. Student flags wrong rating → manual review queue
- **Versioned formula + audit log.** Every Score change attributable. Rollback is a button, not a code change

V2: fine-tuned model reduces hallucination rate (current target <2%, fine-tune target <0.5%). Drift surface stays the same; values get tighter.

### 5. PM-only RAG corpus in V1

RAG enrichment is wired for Product Manager only. The other 7 roles fall through to generic LLM without role-specific grounding.

- Q16 chip-to-role resolver aliases unsupported chips (Marketing, HR, "I want to explore") to Product Manager as fallback
- PM corpus has 29 chunks: frameworks (RICE, AARRR, CIRCLES, JTBD, PRD template), rubrics (what good looks like per skill), approved-quest exemplars, recruiter signals, voice tics
- Other roles use the same prompt + no retrieval grounding. Output works, but is less anchored to role-specific Indian context

V2: per-role corpora — SWE (DSA, system design, Razorpay / Zerodha engineering blog posts), Data Analyst (SQL tutorials, public datasets), Designer (UI patterns + portfolio rubrics), etc. ~30 chunks per role, curated.

Why deferred: content is the bottleneck. PM was tackled first because the user has PM content ready; others wait on curation.

### 6. Quest content in a Markdown blob, not dedicated schema columns

Lesson + Scorecard + Task + Reflection are all packed into one `description` field as structured Markdown. Rendered with react-markdown on /today.

- One LLM call generates all four parts in one shot. Simpler schema, faster ingestion, lower failure surface
- Trade-off: cannot edit Lesson independently of Task, cannot A/B test sections separately, RAG retrieval cannot target a specific section

V2: promote to `lessonTitle`, `lessonContent`, `lessonResources`, `scorecard` as separate columns. Enables per-section editing and A/B testing. Requires 4 separate LLM calls per quest, which is 4× the failure surface — wait until fine-tuned model is reliable.

### 7. RAG = keyword full-text search, not vector embeddings

V1 uses Postgres `websearch_to_tsquery` over the `RagChunk` table. No embeddings.

- Keyword retrieval works well for well-known framework names — RICE, AARRR, JTBD, NSM. The student or LLM query terms match the chunk vocabulary
- Cheap, deterministic, no third-party embedding API dependency

V2: add `pgvector` extension + embeddings (BGE-base-en or text-embedding-3-small). Hybrid retrieval — lexical FTS + cosine similarity, reranked. Vector wins start appearing around 200+ chunks; current corpus is 29.

### 8. Quest selection = streak-broken FIFO, not adaptive

V1 picks the first AVAILABLE quest in `orderInMilestone`, with a streak-break rule (no 3 same-difficulty quests in a row). It does not read student calendar, exam dates, or recent submission quality.

- Deterministic, fast, debuggable
- Honest with the student — same order for everyone in the same milestone, with predictable variance

V2: variance ratio (50/25/15/10 from FRD) enforced by a planner that reads:

- recent submission scores (if a student bombed yesterday's, drop tomorrow's difficulty)
- time-of-day (heavier work scheduled for student's productive hours)
- exam calendar (skip during exam weeks, auto-shift the timeline)
- recovery-from-failure signals (counsellor referral instead of more quests if signal is bad)

Why deferred: needs submission grading + calendar integration to have anything real to optimise against.

### 9. Submission = reflection text + self-difficulty, no file upload

V1 quest submission captures the student's reflection text and self-rated difficulty (EASY / JUST_RIGHT / HARD). File-upload UI is a styled placeholder.

- Closes the SkillEvent → recompute loop with the data we actually need to score the event
- Self-difficulty is the calibrator — student says "easy" → confidence high, "hard" → confidence low

V2: UploadThing integration (already a dependency in the codebase). Grading LLM reads the submission artefact (PRD doc / notebook / Loom / Figma file) and emits a structured rating against the quest's scorecard. Closes the loop end-to-end.

Why deferred: grading needs a rubric per quest, which scales after fine-tune lands consistent quest structure.

---

## AI Evals

How we know the system is actually working. Each AI component has its own eval pipeline — golden set + automated check + human spot check + production monitoring. Numbers gate model version promotion. No AI feature ships at network scale without passing these.

### 1. Skill Rater Eval

What it tests: the LLM correctly rates a student's questionnaire answers + portfolio against the role's expected skills, with calibrated confidence.

- **Golden set:** 200 hand-labelled examples. Each = (questionnaire answers + portfolio snapshot + target role) → expected rating per skill with confidence. Built by reviewers reading actual onboarding answers + scoring against role taxonomies
- **Automated checks:**
  - **Accuracy:** rater output within ±0.15 of golden-set rating, per skill. Target ≥ 85%
  - **Confidence calibration:** Brier score against golden-set confidence. Target ≤ 0.15
  - **Hallucination rate:** rater claims evidence that does not exist in the inputs. Target < 1%. Automated via "is this evidence string present in source text" check
  - **Coverage:** every skill in `role.expectedSkills` rated. Target 100% — defensive fallback fills missing skills with NONE/0 already
- **Human spot check:** 5 random ratings per cohort per week reviewed by a senior PM. Disagreement >15% → flag for golden-set expansion
- **Production monitoring:** confidence-band distribution per cohort. KS-test against previous cohort. Drift > 0.1 → alert + version freeze
- **Acceptance gate:** model version cannot promote to production unless accuracy ≥85% AND hallucination <1% AND calibration ≤ 0.15

### 2. Quest Generation Eval

What it tests: the LLM produces quests in Project-Ashwini's 4-component shape (Lesson + Scorecard + Task + Reflection), anchored on real Indian products, no hypotheticals, no internal-data hallucinations.

- **Golden set:** 50 reference quests across PM / Data Analyst / SWE branches, each manually graded across 6 dimensions
- **Automated checks (LLM-as-judge + structural):**
  - **Structural completeness:** all 4 sections present (`# Lesson`, `# Scorecard`, `# Task`, `# Reflection`). Target 100%
  - **No-hypothetical compliance:** keywords blocked ("hypothetical", "imaginary", "made-up", "pretend"). Target 0 violations
  - **Real-Indian-product anchoring:** at least 1 named real product per quest from approved list (Swiggy, Zepto, Cred, Razorpay, Paytm, etc.). Target 100%
  - **Forbidden internal-data check:** no claims of internal data the student cannot access ("Cred's cashback redemption rate", "Zepto's order log"). Automated via pattern match. Target 0 violations
  - **Public-input verification:** every "input" in the JSON must be a real public source (Kaggle, RBI, Play Store reviews, YouTube). Target 100%
  - **LLM-as-judge scoring:** GPT-4o-mini rates each generated quest against the 50-quest golden set on lesson-quality + scorecard-clarity + task-doability. Target ≥ 4/5 average
- **HITL gate:** every quest passes a human reviewer before publish. Reviewer rejects → reason coded into a categorical tag → fed into next prompt iteration
- **Inter-reviewer agreement:** 10% of reviewed quests are double-reviewed. Agreement target ≥ 90%. Below → reviewer training + rubric tightening
- **HITL throughput:** SLA ≤ 48 hr from generation to decision. Breach → new generation auto-pauses; alert fires
- **Acceptance gate:** model version cannot promote unless structural completeness 100% AND hypothetical-violation rate 0% AND LLM-judge score ≥4/5 on golden set AND reviewer agreement ≥ 90%

### 3. Score Engine Eval

What it tests: the deterministic Score formula produces ratings that correlate with real placement outcomes and do not show demographic skew.

- **Inputs:** historical SkillRatings + verified outcomes (Score from formula vs actual placement / no-placement / salary). One cohort minimum needed to bootstrap; until then evaluation is structural only
- **Predictive validity check:** Pearson correlation between Score (at placement-season start) and verified placement outcome (binary placed/not, plus salary). Target ≥ 0.6 across cohort
- **Calibration check:** for students with Score X, what % actually got placed? Plot calibration curve. Expected diagonal alignment. Brier score on the placement-prediction loss. Target ≤ 0.2
- **Demographic skew audit:** Score distribution segmented by college tier, gender, first-generation-grad flag, rural origin, branch. Statistical test (Mann-Whitney U) per pair. Significant skew → formula investigated, not students
- **False-negative tracking:** students with Score < 40 who got placed via external referral / other channel. % of total placements. Target < 10%. Higher → formula under-rates real talent → re-weight
- **Confidence band correctness:** for ratings shown as Score X ± band, the actual outcome should fall inside the band ≥ 80% of the time. Empirical check on outcomes data
- **Drift:** cohort-over-cohort Score distribution shift via KS-test. Detection within 14 days of outcome landing. Threshold breach → formula version frozen pending retrain
- **Acceptance gate:** formula version cannot promote unless predictive correlation ≥ 0.6 AND no significant demographic skew AND false-negative rate < 10%

### 4. RAG Retrieval Eval

What it tests: when quest gen calls RAG for grounding, the retrieved chunks are relevant to the query.

- **Golden set:** 30 query → expected-chunk-set mappings, hand-labelled. ("RICE prioritization for PM Sem 6 Foundation milestone" → expected chunks: RICE chunk + Approved-RICE-quest chunk + PM rubric chunk)
- **Automated checks:**
  - **Recall@5:** does the top-5 retrieved set include the expected chunks? Target ≥ 90% for the golden set
  - **Precision@5:** of the top-5 retrieved, how many are relevant (by reviewer label)? Target ≥ 70%
  - **MRR (Mean Reciprocal Rank):** position of the first relevant chunk. Target ≥ 0.7
- **Production sampling:** 5% of live retrieval calls logged with query + top chunks → weekly batch-reviewed for relevance
- **Acceptance gate:** before adding new chunks to the corpus, re-run the eval. Recall must not drop > 5pp; precision must not drop > 10pp

### 5. Outcome Capture Eval

What it tests: the 2-of-3 verification gate correctly identifies verified vs disputed outcomes.

- **Golden set:** 50 historical outcomes manually verified end-to-end. Source-by-source agreement labelled
- **Automated checks:**
  - **Match accuracy:** ATS webhook + student self-report + coordinator submission correctly identified as same outcome. Target ≥ 99%
  - **Conflict detection:** disputed outcomes routed to manual review queue, not silently dropped. Target 100%
  - **Source-attribution audit:** each verified outcome has ≥ 2 source IDs recorded. Target 100%
- **Production monitoring:**
  - 1-source-only rate. Acceptable up to 30% (tentative state); higher = pipeline issue
  - Quarantine queue depth. Resolution SLA ≤ 5 business days
- **Acceptance gate:** any pipeline change requires regression on golden set + zero false-verifications in adversarial test (mismatched source pair must NOT register as verified)

### 6. Drift + Data Quality Monitoring (Cross-cutting)

What it tests: production pipelines continue producing the distribution they were calibrated against.

- **KS-test on every pipeline:**
  - Engagement: distribution of quest-completion latency, skip rate, session length
  - Academic: course-pass rate, attendance pattern
  - Happiness: NPS distribution, sentiment shift
  - Employability: Score distribution, role-fit distribution
- **Threshold:** statistic > 0.15 vs cohort baseline → alert + runbook link
- **Hallucination spike alert:** if LLM-as-judge hallucination rate > 2% in any 24-hr window → freeze model version, run regression
- **Calibration breach alert:** if Score predicted-vs-actual diverges > 0.1 in latest 100 outcomes → formula investigation
- **Fraud signals:** reward redemption pattern anomaly (single student → 5 milestone hits in 1 hour → flag), peer-verification clustering (same 3 students always cross-verify each other → flag)
- **Acceptance gate:** before any production deploy, drift dashboard must be green for last 7 days

### 7. Launch Phasing

No AI feature ships to all 20,000 students on Day 1. Five phases, each gated on the previous.

| Phase | Scope | Duration | Gate to next phase |
|---|---|---|---|
| **0. Dev** | Synthetic + golden-set runs only. Internal-only access | Until eval acceptance gates met | All eval thresholds passed in §1–§5 above |
| **1. Internal shadow** | New version runs in shadow alongside production. Old version's output ships; new version's logged | 7–14 days | Shadow comparison within tolerance + zero hallucination spikes |
| **2. Pilot cohort** | One college, ~50 students. Real onboarding, heavy monitoring. HITL doubles its sampling | 14 days | Zero rollback triggers fire + reviewer agreement ≥90% sustained |
| **3. Single-campus rollout** | One full partner campus (~400 students). Full production monitoring active | 30 days | No drift breach + predictive correlation holds + HITL queue stays under SLA |
| **4. Network** | All 50+ partner colleges. Drift monitoring on. Reviewer rotation active | Ongoing | Per-cohort eval continues; new versions re-enter Phase 1 |

Skill Rater, Quest Gen, RAG corpus updates, and Score Engine formula changes all follow this. A model version cannot skip phases.

### 8. Shadow Mode (per AI component)

Shadow mode = new version runs alongside current production, both produce outputs, only the current version's output is surfaced to users. The new version's output is logged for comparison.

- **Skill Rater shadow:** new model rates the same student. Compare ratings + confidence. Promote if new version is within 0.1 of old's rating on a 200-student holdout AND beats the old on the golden set by ≥5%
- **Quest Gen shadow:** new prompt/model generates quests for the same milestone. Old's quests ship to students via HITL. New's quests routed to a separate reviewer pool. Promote if new version's HITL approval rate is ≥5pp better AND structural-compliance is ≥95% AND no-hypothetical rate is 100%
- **Score Engine shadow:** new formula computes Score in parallel. Old formula's Score shown to student / recruiter. New formula's Score logged. Promote only after 1 cohort of outcome data — new formula must show ≥0.05 correlation improvement AND zero demographic skew vs old
- **RAG retrieval shadow:** new corpus / new retrieval logic returns chunks alongside the production query. Compare top-5 overlap, recall@5 on golden set. Promote if recall improves AND precision does not drop > 10pp

Every shadow run logs a `shadow_comparison_id` so the same student's outputs across old/new are matchable.

### 9. Push-to-Production Criteria

Checklist that has to be clean before any AI feature promotes to the next phase.

- All numerical eval acceptance gates met (§1–§5)
- Shadow mode comparison met for ≥7 days
- HITL queue is empty or within SLA for ≥48 hours
- No active drift alerts on any pipeline
- Rollback runbook documented and tested (dry-run within last 30 days)
- Demographic skew audit run on last 100 outputs — no significant skew (p < 0.01) in any protected subgroup
- Reviewer team trained on the new behaviour (1-page changelog circulated; agreement ≥ 90% on 20-quest re-rate post-training)
- Engineering team signed off on observability — every new code path emits the events the eval dashboard needs

A push without all checks green requires a written exception from ML Lead + DPO, logged in the audit trail.

### 10. Rollback Triggers

Automated rollback flips production to the previous version within seconds. Manual rollback is human-decided within 1 hour.

**Automated triggers (instant flip):**

- Hallucination rate > 2% in any rolling 24-hour window
- KS-test drift statistic > 0.15 vs baseline on any pipeline
- HITL rejection rate > 30% over the last 100 reviewed items
- Demographic skew alert: p < 0.01 in any protected subgroup over the last 500 outputs
- Student-contest rate on ratings > 5% over the last 24 hours
- HTTP error rate to OpenRouter > 10% over 5 minutes — fallback model auto-activates; primary model marked for review

**Manual rollback triggers (within 1 hour):**

- 3+ student complaints citing the same model output failure mode
- Senior reviewer flags the model version as systemically wrong on a structural dimension
- Recruiter-reported false-positive on a credential (Score said high, candidate clearly weak in interview)
- Predictive correlation drops below 0.5 on the latest 100 outcome events
- Legal / DPO flags formula bias finding

Every rollback fires an incident ticket with:

- Trigger that fired
- Affected user count
- Auto-collected last 100 outputs of the failing version
- Recommended next step (retrain queue / freeze + investigate / corpus update / prompt revision)

Each rollback feeds the next version's eval. The version that rolled back cannot promote again without addressing the trigger that fired it.

---

## Success Metrics

### North Star

**Year 1 — Verified credentials created per cohort.** Directly measurable. Tracks whether the core loop is completing — student finishes Foundation, Smart Portfolio populates, Score computes, credential URL issues. Leading indicator of placement outcomes.

**Year 2+ — Verified placements per quarter via Sunstone credentials.** Not measurable in Year 1 — naming it now would be aspirational, not operational. Promotes to North Star once the recruiter side has signal and ≥2–3 placements have been hired via the credential.

### Supporting Metrics

| Layer | Metric | Signal | Healthy threshold |
|---|---|---|---|
| **Acquisition** | New student onboardings per cohort | Is rollout landing at the campus? | ≥80% of enrolled cohort |
| **Activation** | Onboarding completed within 24 hrs of sign-up | Is the first 60 seconds working? | ≥70% |
| **Engagement** | 7-day quest completion rate | Is the grind sticking? | ≥40% (below = quest design broken) |
| **Engagement** | Daily Pulse opens (Sem 7 cohort) | Is Placement-Year Mode landing? | ≥60% daily active |
| **Quality** | HITL approval rate on generated quests | Is quest gen producing usable content? | ≥85% |
| **Quality** | Peer verification participation rate | Are students validating each other? | ≥30% of portfolio items peer-verified |
| **Score** | Average Score lift per quarter per active student | Is the system actually moving readiness? | +8–12 points/quarter |
| **Score** | Predictive correlation with verified outcomes | Is the Score honest? | ≥0.6 (gates formula version promotion) |
| **Recruiter** | Credential URL views per cohort | Are recruiters actually opening it? | Day-1 metric — set after first cohort |
| **Recruiter** | ATS enrichment match accuracy | Are credentials landing in the right candidate record? | ≥99% (zero false-match tolerance) |
| **Outcome** | Verified placements per cohort | The whole point | Cohort-over-cohort lift ≥5pp |
| **Outcome** | Salary at placement vs cohort baseline | The compounding lever | +15–20% lift |
| **Operations** | At-risk-to-counsellor referral lag | Is the coordinator workflow tight? | <48 hrs |
| **Operations** | HITL queue depth | Is content generation pacing reviewer capacity? | <48 hr SLA, never breached |
| **Operations** | Coordinator Excel-time saved per week | Is the internal product replacing real work? | ≥20 hours/coordinator/week (the 60% target) |
| **Business** | Outbound recruiter-acquisition cost per partner | Is the credential pulling recruiters inbound? | Year-2 metric; track from Year-1 baseline |
| **Business** | New partner college adoption rate | Is per-campus aggregate becoming a sales lever? | ≥2 new partners signed per quarter from cohort case studies |

### Watch above all else

In the first cohort, **onboarding completion + 7-day quest completion**. The Score, the portfolio, the credential — none of it exists if students don't start and don't return. If those two break, everything downstream collapses.

In the second cohort onwards, **predictive correlation between Score and verified outcomes**. If the Score doesn't correlate with who actually gets placed, the recruiter trust thesis breaks and the credential becomes a vanity badge. That's the existential metric.

In every cohort, **HITL queue health**. Once HITL backs up, content generation auto-pauses. Once that pauses, students run out of quests. Once that happens, completion crashes. The queue is the load-bearing wall.

---

## Appendix

### Glossary

| Term | Meaning |
|---|---|
| **Employment Readiness Score** | A 0–100 per-job-role number for each student. Computed as `Σ (rating × confidence × role-weight)` across the role's expected skills. Dynamic — updates on every quest, peer verification, external import, and interview-stage outcome |
| **Pulse** | The student's single-screen daily view. Shows one task, recent progress, peer benchmark, Score trend. Cadence is opt-in in Y1–2, weekly in Y3, daily in Y4 |
| **Smart Portfolio** | Auto-aggregated evidence layer per student. Every quest output, peer rating, external import, certificate lands here — role-tagged, time-stamped, peer-verifiable |
| **Verified Credential** | A signed public URL per student per job role. Recruiter clicks, verifies in one tap, sees Score with confidence band + 3–5 evidence highlights + tailored resume link. Anti-tamper via Ed25519 signature |
| **Quest tree** | The full sequence of quests a student walks. Per-college, per-role, per-skill-level — built from the college's actual recruiter history |
| **Main quest vs Side quest** | Main = roles the college actually recruits for. Side = aspirational roles the college doesn't recruit for, opened with a brutal-honesty modal ("PM is great. Your college doesn't get PM recruiters. You're walking this alone.") |
| **Variance logic** | The mix of hard / easy / free days in the quest stream. Roughly 50% medium, 25% hard, 15% easy, 10% free. Designed against burnout, not against attendance |
| **Skill rating (rating + confidence + level)** | Per-student per-skill ML output. Rating 0–1, confidence 0–1, level enum (NONE / EXPOSURE / APPLIED / SHIPPED). Computed by the LLM Skill Rater; recomputed by formula on every SkillEvent |
| **HITL (Human-In-The-Loop)** | Every AI-generated quest passes mandatory human review before students see it. SLA <48 hrs; if the queue backs up, new generation auto-pauses |
| **RAG (Retrieval-Augmented Generation)** | Quest gen retrieves relevant chunks from a corpus (frameworks, rubrics, approved-quest exemplars) and injects them into the LLM prompt for grounding. V1 uses Postgres FTS; V2 adds pgvector |
| **Pipeline** | One of four data streams Sunstone consolidates: Engagement (real-time quest activity), Academic (LMS daily batch), Happiness (NPS + sentiment), Employability (Score + verified outcomes) |
| **2-of-3 outcome verification** | A placement outcome counts as verified only when at least 2 of 3 sources agree — coordinator submission + student self-report + ATS webhook. Single-source = tentative; conflict = quarantined |
| **Drift detection** | KS-test on every pipeline against cohort baseline. Threshold >0.15 → alert + version freeze. Catches the system going wrong before it shows up in outcomes |
| **Shadow mode** | A new model / formula version runs alongside production; both produce outputs, only the production version is surfaced. Used to compare new vs old before promoting |
| **Cold start** | A student joining in Sem 7 with no Sunstone footprint. Handled via bulk external import (GitHub / LeetCode / LORs), diagnostic quests, and Placement-Year Mode |
| **Score formula version** | The Score formula is versioned (currently v2). Every Score change has the formula version attached. Promotion to a new version requires shadow mode + predictive-validity gates |

### Feature ID Reference

Codes from the Idea doc + Student / Sunstone / Recruiter PRDs.

**Student side**

| ID | Feature |
|---|---|
| **S1** | College Recruitment Data Ingestion |
| **S2** | Branch Tree Builder (per-college quest tree from recruiter history) |
| **Q1** | Foundation Quest Track (Excel, SQL, Power BI, AI tools) |
| **Q2** | Branched Quests (role-specific tracks) |
| **Q3** | Main / Side Quest Engine |
| **Q4** | Skill Transferability (switching tracks doesn't reset progress) |
| **Q5** | Quest Variance Logic (hard / easy / free / bad days mix) |
| **Q6** | Real Rewards (cash-equivalent vouchers at milestones) |
| **D1** | Story Library (alumni journeys per branch) |
| **D2** | Calibrating Question Bank (branch-fork fit-signal questions) |
| **D3** | Alignment Output Engine ("you fit X%, gap Y, alternatives Z%") |
| **P1** | Pulse (single-screen daily view) |
| **P2** | Conversational Career Coach (RAG over student's own data) |
| **P3** | Employment Readiness Score |
| **M1** | Smart Portfolio |
| **M2** | Dynamic Resume Builder (per-role PDF + ATS text) |
| **M3** | Real-Time Recruiter Tailor (7–14 days before recruiter visit) |
| **M4** | Continuous Job Matching (experiential → paid intern → full-time) |
| **M5** | Recruiter Relationship Manager (Day 5/10/14 ghost-close) |
| **SU1** | Counsellor Connect Nudge (auto-trigger on disengagement) |
| **SU2** | Placement-Year Mode (Sem 7 daily Pulse + mocks) |
| **SU3** | Public Student Profile (consent-gated credential URL) |

**Sunstone side**

| ID | Feature |
|---|---|
| **F1** | Engagement Pipeline (real-time quest activity stream) |
| **F2** | Academic Performance Pipeline (LMS daily batch) |
| **F3** | Happiness Index Pipeline (NPS + sentiment + counsellor ratings) |
| **F4** | Employability Pipeline (Score + verified outcomes) |
| **F5** | Quest Generation Model + HITL Review Workflow |
| **F6** | Unified Operating Console (Coordinator + Multi-Campus views) |
| **F7** | Outcome Recording Workflow (2-of-3 multi-source verification) |
| **F8** | Drift + Data Quality Monitoring |
| **F9** | DPDP + Audit View (PII access log, formula history, right-to-erasure) |

**Recruiter side**

| ID | Feature |
|---|---|
| **R1** | Sunstone Verified Credential (signed public URL per student per job) |
| **R2** | Recruiter Lookup Tool (optional, no-signup verification) |
| **R3** | ATS Enrichment Layer (Workday, Greenhouse, Naukri, Lever, Zoho) |
| **R4** | Outcome Capture (ATS webhook + student self-report + coordinator) |

### References & Documents

Internal docs (in `/Users/ashwinimishra/sunstone/`):

- **Idea.md** — founding narrative, four-layer solution, flywheel
- **BRD.md** — business requirements, PAP revenue math
- **Requirements.md** — scope, build assumptions, deferred decisions
- **FRD.md** — functional spec, feature-by-feature
- **PRD/Student.md** — student-side product (S, Q, D, P, M, SU codes)
- **PRD/Sunstone.md** — internal operating layer (F codes)
- **PRD/Recruiter.md** — credential bureau layer (R codes)
- **Architecture.md** — system architecture, AI/ML services, data flow
- **Plan.md** — build plan, MoSCoW prioritisation, milestones

External:

- **Working app prototype** — `localhost:3000` Next.js 15 + Supabase + Prisma + OpenRouter
- **User Journey flowchart** — [Miro board](https://miro.com/app/board/uXjVHT1aqsA=)
- **Wireframes** — Stitch project "Sunstone Student — Employment Readiness" (33 screens)

Sources cited in TAM section:

- [AISHE 2021–22 Final Report](https://aishe.gov.in/aishe-final-report/)
- [AICTE Approval Process 2024–25](https://www.aicte-india.org/bureaus/approval/approal-process-2024-25)
- [India EdTech Market Outlook 2030 (Statista)](https://www.statista.com/statistics/1278197/india-edtech-industry-value/)
- [Sunstone Pay-After-Placement](https://sunstone.in/)
