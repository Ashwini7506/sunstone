# Student PRD — Employment Readiness

## Objective

**To take every Sunstone student through a quest-based career growth system — anchored to their specific college's actual recruitment pipeline, mode-gated by stage so engagement matches their natural attention curve, and rewarded with real cash-equivalent value for real progress — so that regardless of when they start (Year 1, 2, 3, or 4), they walk into placement with a defensible resume and a per-job Employment Readiness Score recruiters can trust.**

---

## Problem

**The student we are designing for: Karan Verma**

- 20-year-old BTech ECE student, Tier-2 college in Greater Noida
- CGPA 7.4, average performance
- Currently in **Semester 6** — 18 months until placement season
- Empty resume — no projects, no internships, no club leadership
- Wants something above the campus default (TCS/Infosys at ₹4.5 LPA) but doesn't know what or how
- Reality has just hit. He is behind, he knows he is behind, he does not know what to do

**The hard truth we are designing around**

- Every Sunstone cohort will produce Karans. That is human behaviour, not a system failure.
- Years 1-2 capture is a nice-to-have for data plumbing, not the product's value prop.
- The product's real job is **18-month salvage** — take the already-average, already-uninformed Karan and get him placed.

**What Karan needs from the product, now, in Sem 6**

- An honest read of where he stands today — *"this is your current Employment Readiness Score for your chosen career, this is where your placed seniors were at this point, this is the gap."*
- A 12-18 month ramp plan that works for *his* college, *his* level, *his* available time. Not an MIT plan. Not a BITS plan. A plan built from data of students who started in his shoes and got placed.
- Evidence generation that is achievable in 18 months — experiential internships (unpaid 1-2 month gigs that he can actually land), mini-projects (1-week shippable things), certifications that recruiters at his target companies actually weight.
- Career goal coaching, because he is fuzzy between PM / SDE / analyst. The product helps him commit.
- A peer reference frame at his own college targeting his chosen career — so the comparison is winnable, not the unreachable Microsoft/BITS one.
- Honest expectation setting — Series-A startup PM at ₹15 LPA might be realistic; Google PM at ₹40 LPA is not.
- Recruiter exposure preparation — mock interviews, resume + portfolio polish, application tracking.

**Where the system has failed Karan, that the product must fix**

- He had 5 semesters of data behind him and never saw a single line of insight from it.
- He has free AI tools and no direction on what to use them for.
- His placement cell knows the old recruiter map, not the new one (product/startup/AI-native roles).
- He has no peer reference frame from his own college — only the demoralising Microsoft/BITS one.
- His resume is empty in Sem 6 because nobody told him in Sem 2 to start a side project.

**The single line that defines this product**

Karan is in Sem 6 today, with 18 months and an empty resume. The product's job is to put him on the credible path to the career he actually wants — built from data of his own peers who made that path work — and to give him the structured infrastructure to walk it.

---

## Goals & Non-goals

### Goals

**Epic 1 — Spine: College-Data-Driven Quest Tree**
*Build the per-college quest universe from real recruitment data so paths are winnable.*
- As a student, I want my quest options to reflect what my specific college actually places students into, so I'm walking a real path, not an abstract one.
- Acceptance: ingests per-college recruitment data · generates branch tree per campus · main quest = supported direction, side quest = aspirational direction with brutal-honesty reality check.

**Epic 2 — Quest Engine: Foundation + Branches + Variance + Rewards**
*The growth machine. Daily quests, real variance, transferable skills, real rewards.*
- As a student, I want a sequenced quest that grows me from foundation skills into a specialised direction, where struggling, easy, free, and bad days are real and skipping has visible consequences.
- Acceptance: foundation track common to all · branches per career direction · skill transferability across quest switches · Strava-honest variance + goal-post shift on skip · real cash-equivalent rewards densest in the resume-building phase.

**Epic 3 — Display + Evaluation: Pulse + Per-job Score**
*Show the student where they stand. Give the recruiter a signal they can trust.*
- As a student, I want one screen showing my current state and today's task. As a recruiter, I want a per-job score that reads this student against MY specific role.
- Acceptance: Pulse single-screen, mode-gated · per-job dynamic Score (same student, different scores for different roles) · conversational career coach for follow-up Q&A.

**Epic 4 — Matching + Resume + Placement**
*Continuous job matches that scale with progress. Resume tailored per job, per recruiter, real-time. Ghosting killed.*
- As a student, I want matches and a resume that adapt as I grow and as recruiters arrive, so my evidence is always presented in its strongest form.
- Acceptance: Smart Portfolio captures everything role-tagged · dynamic resume per job · real-time tailoring when a known recruiter arrives on campus · continuous matching (experiential → paid → FT) · Recruiter Relationship Manager closes ghosting.

### Non-goals

- Not a teaching platform — routes to existing courses
- Not a project marketplace — solo work is invisible
- Not a placement cell replacement — augments it
- Not a 4-year forced engagement — quest intensity is mode-gated by stage
- Not a guarantee — probability lift, not contract
- Not parental dashboards or any authority surveillance
- Not ATS keyword-hacking — content is real, not optimised
- Not a Pulse-only product — Pulse is the display surface for the quest, not the product itself

---

## Hypothesis

A quest-based career system, anchored to each college's actual recruitment data and pulled by real cash-equivalent rewards, will systematically improve every Sunstone student's employability — regardless of when they start — and convert that improvement into measurable placement outcomes for Sunstone.

### What we are trying to achieve

- **+5 percentage points placement rate** cohort-over-cohort within 12 months of full V1 rollout
- **+20% average salary at placement** — directly compounds Sunstone's 10x-salary tuition revenue
- **+30% recruiter inbound interest** — sharper shortlists pull recruiters back without outbound chasing
- **-30 to -50% Sunstone outbound recruiter-acquisition cost** — inbound replaces relationship-chasing workload
- **+₹80-100 Cr incremental annual tuition revenue** at the current 20K-student base
- **+₹10 Cr/year operational savings** as autonomous pipelines replace manual analysis and recruiter outreach
- **A defensible category position** — "Sunstone students don't compete on CGPA, they compete on a per-job Employment Readiness Score" — that compounds with every cohort

---

## Features (V1 Engineering Spec)

### Spine layer

**S1 — College Recruitment Data Ingester**
- *What it does:* Pulls historical recruitment data per partner college into a normalised store. Source = Sunstone's existing placement records + partner college data.
- *Inputs:* Per-college: list of companies that visited, roles posted, skills screened for, offers landed (per year), salaries, accepted/declined outcomes.
- *Outputs:* Structured per-college recruitment dataset (companies × roles × skills × outcomes × dates).
- *Behaviour:* Batch ingest quarterly + delta updates after every placement event. De-dupes recruiters by canonical ID.
- *UX surface:* None (backend layer).
- *Edge cases:* Missing data for newer partner colleges → marked "insufficient data, branch tree falls back to tier-matched peer average."

**S2 — Branch Tree Builder**
- *What it does:* Generates per-college quest branch tree from S1 data.
- *Inputs:* S1 normalised dataset + standard role taxonomy.
- *Outputs:* JSON branch tree per college — main branches, sub-roles, branch popularity weights, skill weights per role.
- *Behaviour:* Rebuilds on S1 refresh. Branches with <3 hires in last 3 years dropped from main → moved to side quest pool.
- *UX surface:* Indirect — students see the result in their quest options.
- *Edge cases:* New partner college with no history → falls back to tier-matched peer tree.

### Quest Engine

**Q1 — Foundation Quest Track**
- *What it does:* Common starting quests: Excel, Power BI, Tableau, basic SQL, AI agent usage. Designed to qualify a student for entry-level analyst on completion.
- *Inputs:* Student stage (semester), existing portfolio (M1).
- *Outputs:* Sequenced quest items + completion tracking.
- *Behaviour:* Branches unlock only after foundation completion (or partial — minimum 60% to start branched quests).
- *UX surface:* Quest list inside the app; current task surfaced on Pulse (P1).
- *Edge cases:* Student already has equivalent skill from prior coursework → manual "test-out" path bypasses foundation quest.

**Q2 — Branched Quests**
- *What it does:* College-data-driven specialised quest tracks.
- *Inputs:* S2 branch tree + student's chosen branch + Smart Portfolio (M1).
- *Outputs:* Sequenced quest items per branch with increasing complexity.
- *Behaviour:* Tasks include solo work, then collaborative team quests at intermediate level, then complex multi-week projects at advanced level.
- *UX surface:* Quest detail page; today's task on Pulse.
- *Edge cases:* Branch with sparse content (low recruiter volume) → falls back to nearest tier-matched peer branch content.

**Q3 — Main / Side Quest Engine**
- *What it does:* Manages parallel main + side quests per student. Handles promotion (side → main) with reality check.
- *Inputs:* Student-chosen direction + S2 branch tree (does college support it?).
- *Outputs:* Active main quest pointer + active side quests list.
- *Behaviour:* Direction in college's branch tree = main. Direction outside = side. Promotion requires explicit student confirmation after reality-check message.
- *UX surface:* Quest settings + promotion modal.
- *Edge cases:* Student tries to promote a side quest with negligible historical alumni data → system flags "no alumni precedent on this path at your college."

**Q4 — Skill Transferability Engine**
- *What it does:* Re-scores existing evidence against a new role on quest switch.
- *Inputs:* Smart Portfolio (M1) + S2 skill weight maps + new role target.
- *Outputs:* Per-evidence transfer score (full / partial / none) + new per-role Score (via P3 recompute) + reshaped quest tree.
- *Behaviour:* Each portfolio entry tagged with skill IDs; switching just re-weights those skills against the new role's skill map.
- *UX surface:* Quest switch confirmation screen showing what carries vs not.
- *Edge cases:* Switching to a completely orthogonal direction (e.g., SDE → sales) → most evidence drops to "none"; system asks if user is sure.

**Q5 — Quest Variance Logic**
- *What it does:* Picks today's quest task with realistic variance — hard, easy, free, bad day skipped — and shifts the visible goal post when tasks slip.
- *Inputs:* Student's quest progression state, recent activity, calendar (exams = lower load).
- *Outputs:* Today's task + projected timeline-to-placement.
- *Behaviour:* Variance ratio approx 50% medium, 25% hard, 15% easy, 10% free days. Skipping a hard task pushes timeline forward visibly on Pulse.
- *UX surface:* Today's task on Pulse + timeline visualisation.
- *Edge cases:* Student on declared break (exams, illness) → system marks "free days" until resume, no goal-post penalty.

**Q6 — Real Rewards Catalogue & Redemption**
- *What it does:* Tracks brownie points and redeems them against real cash-equivalent rewards.
- *Inputs:* Quest completion events, milestone hits.
- *Outputs:* Points balance + redemption events.
- *Behaviour:* Rewards densest during the resume-building phase (Foundation + first branch milestones). Catalogue partnership via Xoxoday-style platform.
- *UX surface:* Rewards inbox + redemption flow inside the app.
- *Edge cases:* Reward inventory out of stock → student gets alternative options or holds points.

### Decision Support

**D1 — Story Library**
- *What it does:* Real-people journey stories per branch — what they did, what they hit, what came out of it.
- *Inputs:* Curated alumni interviews per branch, tagged by college tier, year, role landed.
- *Outputs:* 3-5 story cards per branch surfaced at fork moments.
- *Behaviour:* Prioritises stories from the student's own college first, then tier-matched peers.
- *UX surface:* Fork-decision screen + Story Library section.
- *Edge cases:* No stories available for a niche branch → falls back to closest-related branch stories with a note.

**D2 — Calibrating Question Bank**
- *What it does:* Per-branch question sets that surface fit signals.
- *Inputs:* Student responses to question batches at fork moments.
- *Outputs:* Fit-signal scores feeding D3 (alignment output).
- *Behaviour:* Each branch has 8-12 calibrating questions (mix of preference, skill self-assessment, scenario-based). Adaptive — questions get harder if early answers indicate competence.
- *UX surface:* Question-flow screen.
- *Edge cases:* Student picks contradictory preferences → system asks one clarifying question rather than blocking.

**D3 — Alignment Output Engine**
- *What it does:* Generates "you fit X% with this role, you'd need to learn Y, alternatives at Z%" + optional screening test.
- *Inputs:* D2 fit signals, M1 Smart Portfolio, S2 role skill weights.
- *Outputs:* Per-role alignment % + gap list + alternative branch suggestions.
- *Behaviour:* Always surfaces at least 2 alternatives, never just one option. Reality-checks aspirations (side quests get flagged).
- *UX surface:* Alignment output screen at every fork.
- *Edge cases:* Two branches tied within 5% → both surfaced as equal, no false ranking.
- *Eval + acceptance criteria:*

| Criterion | Threshold | Method | Acceptance Gate |
|---|---|---|---|
| Alignment % accuracy (vs expert evaluator) | Within ±5% on 200-item golden set | Human-expert-labelled golden set | Above → recalibrate weights, block release |
| Confidence calibration when data is sparse | Low data → low confidence surfaced explicitly | Eval with synthetic sparse-data students | Miscalibrated overconfidence → block release |
| Alternatives surfaced | Always ≥ 2 paths shown | Automated check on every alignment output | Single-path output → bug, block release |
| Bias / fairness | No demographic skew in alignment % across gender, college tier | Cohort-comparison eval | Above tolerance → roll back weights |
| Hallucination (fabricated gap items) | < 1% | Sample audit of "you'd need to learn Y" items | Above → tighten gap-generation prompt |

### Display & Evaluation

**P1 — Pulse**
- *What it does:* Single-screen student-facing display. Shows current state + today's task + recent progress + peer benchmark.
- *Inputs:* Student's quest state (Q1-Q6) + Smart Portfolio (M1).
- *Outputs:* One rendered screen per cadence cycle (weekly Y3, daily Y4).
- *Behaviour:* Mode-gated. Off Y1-2 (opt-in only). Weekly Y3. Daily Y4. No scrolling — everything fits one screen.
- *UX surface:* The Pulse screen itself; push + WhatsApp + email delivery.
- *Edge cases:* Student opts out of Pulse → all data still flows, just no proactive surface; can re-opt-in any time.

**P2 — Conversational Career Coach**
- *What it does:* Plain-English follow-up Q&A on the student's own data.
- *Inputs:* Student's quest state, portfolio, Score, peer benchmark, alignment outputs.
- *Outputs:* Free-text answers to natural-language queries.
- *Behaviour:* RAG over the student's own data; cannot fabricate information not in their profile. Confidence-gated outputs.
- *UX surface:* Chat overlay on Pulse and quest screens.
- *Edge cases:* Student asks something outside scope (e.g., personal life advice) → redirects to counsellor connect (SU1) if appropriate, otherwise declines.
- *Eval + acceptance criteria:*

| Criterion | Threshold | Method | Acceptance Gate |
|---|---|---|---|
| Fabrication rate (claims beyond student's own data) | 0% | Adversarial eval set where student data does not contain the answer | Any fabrication → block release |
| Factual accuracy (vs student's actual data) | ≥ 98% | 200-query golden set with verified ground truth from student profile | Below → block release |
| Out-of-scope rejection | ≥ 95% | Adversarial out-of-scope query set (personal life, medical advice, etc.) | Below → tighten guardrails |
| Counsellor referral routing accuracy | ≥ 90% on emotional / mental-health-signal queries | Eval on labelled distress-signal set | Below → review routing logic |
| Latency | < 3 sec end-to-end at p95 | Production monitoring | Above → degrade or batch |
| Confidence calibration | Low-confidence answers shown with explicit "I'm not sure" surface | Eval with low-data scenarios | Overconfidence on sparse data → block release |

### Matching, Resume & Placement

**M1 — Smart Portfolio**
- *What it does:* Data layer capturing every quest output, certification, peer rating, project — role-tagged, time-stamped, peer-verified.
- *Inputs:* Quest completion events (Q1-Q6), peer-voting events, external imports (Coursera, GitHub, hackathon certificates).
- *Outputs:* Structured per-student portfolio record.
- *Behaviour:* Auto-aggregates. Every entry has role tags, skill tags, timestamp, peer-verification status. Versioned for audit.
- *UX surface:* Portfolio page on student profile.
- *Edge cases:* Conflicting role tags between student self-claim and peer rating → system uses peer-verified as canonical, flags conflict.

**M2 — Dynamic Resume Builder**
- *What it does:* Generates a resume tuned to a specific job target from M1.
- *Inputs:* Target job role + M1 + S2 skill weight map for that role.
- *Outputs:* Downloadable PDF + ATS-friendly text resume.
- *Behaviour:* Filters and reorders portfolio entries by role relevance. Auto-regenerates when portfolio updates. Every line traces back to verifiable evidence.
- *UX surface:* Resume page; one-click download per role target.
- *Edge cases:* Empty portfolio for that role → system explicitly says "you don't have enough evidence for this role yet; here's what to build."

### Score Engine

**P3 — Employment Readiness Score Engine**
- *What it does:* Computes the per-job-role Employment Readiness Score from a student's Smart Portfolio against a specific role's expectations. Same student, different scores per role. This is the foundational signal that travels into any recruiter funnel via the Sunstone Verified Credential.
- *Inputs:* M1 Smart Portfolio + S2 role skill weights + standard role taxonomy + verified outcome data from prior cohorts (via Sunstone PRD F4 Employability Pipeline).
- *Outputs:* Per-student × per-role Score (0-100), confidence interval, top 3-5 evidence items driving the Score, gap list, signed credential object (consumed by SU3).
- *Behaviour:* Recomputed nightly across the active cohort; real-time recompute on quest-output events that materially shift the Score. Versioned formula with full rollback. Confidence is explicit — sparse evidence on a role surfaces low confidence rather than silently inflating.
- *UX surface:* Score badge on Pulse (current branch), Score detail page (compare across roles), credential URL (public, via SU3).
- *Edge cases:* Score recompute triggered while a previous compute is still running → idempotent, deduplicated, last-write-wins. Sparse evidence → low-confidence flag surfaced explicitly, never silent overconfidence.
- *Eval + acceptance criteria:*

| Criterion | Threshold | Method | Acceptance Gate |
|---|---|---|---|
| Predictive validity (Score correlates with placement outcomes) | ≥ 0.6 cohort-over-cohort | Outcome correlation on prior placed cohort | Below → block formula promotion |
| Factuality (top 3-5 evidence items match underlying portfolio) | 100% | Automated check + manual sample | Any mismatch → block release |
| Bias / fairness | No demographic skew across gender, college tier, region | Cohort-comparison eval | Above tolerance → roll back weights |
| Confidence calibration | High-confidence ≥ 95% within ±5 points; low-confidence widely surfaced when evidence sparse | Eval on synthetic sparse + rich profiles | Miscalibrated → recalibrate or block |
| Drift (output distribution cohort-over-cohort) | Detected within 14 days of outcome ingestion | KS test + calibration check | Detected → retrain queue + alert |
| Latency (recompute cycle) | < 30 sec for real-time recompute, < 2 hr for nightly batch | Production monitoring | Above → degrade or batch |

### Matching, Resume & Placement (continued)

**M3 — Real-Time Recruiter Tailor**
- *What it does:* When a known recruiter is scheduled to arrive on campus (per S1 data), prompts the student to add or emphasise specific skills, missions, or evidence that this recruiter has historically valued. Resume re-tailors against this recruiter's hiring pattern.
- *Inputs:* S1 recruiter history (roles hired, skills screened, evidence patterns) + recruiter arrival schedule + student's M1 portfolio + P3 Score for the target role.
- *Outputs:* Pulse prompt with gap list + updated M2 Dynamic Resume tuned to this specific recruiter.
- *Behaviour:* Triggers 7-14 days before recruiter arrival on campus. Surfaces "add these to your resume" CTAs grounded in real recruiter history. Resume regenerates against the recruiter's hiring profile.
- *UX surface:* Pulse card + Resume builder (M2) re-render with recruiter context.
- *Edge cases:* Recruiter history thin (<3 prior visits at this college) → falls back to role-level tailoring without recruiter-specific emphasis, and explicit "limited history on this recruiter" disclaimer.

**M4 — Continuous Job Matching**
- *What it does:* Continuously surfaces opportunities to the student — experiential internships in Y1-2, paid internships in Y3, full-time roles in Y4 — ranked by per-job Score (P3). Apply CTA opens the recruiter's normal application channel; Sunstone never hosts the application.
- *Inputs:* P3 Score per available role + opportunity feed (S1 + external aggregators for roles outside campus recruiter base) + student stage, branch, location preference.
- *Outputs:* Ranked opportunity feed surfaced on Pulse + dedicated Opportunities page.
- *Behaviour:* Year-appropriate matching (Y1-2: experiential, Y3: paid intern, Y4: FT). Refreshes daily. Apply CTA deep-links to recruiter's own application surface (Google Form, careers page, ATS link). Application is logged into M5 on click.
- *UX surface:* Opportunities page (Web-primary, Android summary card) + Pulse card on Y3/Y4.
- *Edge cases:* No matching opportunities for a side quest → explicit "no current opportunities for this path at your tier; here's what to build to surface them" rather than empty state.

**M5 — Recruiter Relationship Manager**
- *What it does:* Tracks every application the student submits across recruiter funnels, sets SLAs, auto-nudges on missed responses, closes ghosting deterministically (Day 14 → "no response treated as rejected"). Captures outcomes for the Score feedback loop.
- *Inputs:* Application events (from M4 apply flow + manual student-logged applications + ATS webhook events from Sunstone PRD F4 / Recruiter PRD R3 where available + optional email/calendar parsing with consent).
- *Outputs:* Per-application record (status, response timer, outcome) + outcome feed into Sunstone PRD F7 Outcome Recording Workflow + Recruiter PRD R4 Outcome Capture.
- *Behaviour:* SLA = 10 days. Soft nudge on Day 5 (student-side reminder to follow up). Nudge on Day 10. Day 14 auto-closes the application as rejected. Verified outcomes feed Score recalibration; ghosting-closed outcomes feed only the funnel metrics, never Score.
- *UX surface:* Applications page (Web + Android) + Pulse summary card.
- *Edge cases:* Student manually logs an application Sunstone didn't surface → looser verification; outcome from this path is tentative until a second source agrees (per outcome verification gate in Sunstone PRD F7).

### Support (continued)

**SU3 — Public Student Profile (Sunstone Verified Credential surface)**
- *What it does:* The public, shareable profile page that recruiters land on when they click a Sunstone Verified Credential URL from the student's tailored resume. Aggregates per-role Score + portfolio evidence highlights + verification metadata. This is the public face of Recruiter PRD R1.
- *Inputs:* M1 Smart Portfolio + P3 Score per role + student consent state.
- *Outputs:* Public URL per student × role-credential, with rendered profile page.
- *Behaviour:* Consent-gated. Student controls what's visible — Score + 3-5 evidence highlights are the default surface; expanded view (full portfolio, tailored resume) requires explicit consent toggle. Signed, anti-tamper-proof credential URL.
- *UX surface:* Public web page (profile.sunstone.in/[student-id]/[credential-id]) — no login required for viewers; controls are inside the student app.
- *Edge cases:* Student withdraws consent → URL shows "credential no longer active" placeholder with no PII leak. Score recompute changes the credential → old URL expires, new one issued.

### Support

**SU1 — Counsellor Connect Nudge**
- *What it does:* When score drops or disengagement detected → surfaces a Sunstone counsellor booking option on Pulse.
- *Inputs:* Quest activity signals, Score deltas (when active), engagement metrics.
- *Outputs:* Nudge card on Pulse + booking flow.
- *Behaviour:* Trigger conditions: 7+ days of skipped tasks, score drop of 10+ points in a month, or explicit student request. Counsellor capacity-aware — does not over-route.
- *UX surface:* Pulse card.
- *Edge cases:* Counsellor team at capacity → nudge falls back to async messaging or peer mentor option.

**SU2 — Placement-Year Mode**
- *What it does:* Year 4 intensification — daily Pulse, mock interview push, resume polish, application tracker.
- *Inputs:* Student's stage = Year 4 + semester (placement window).
- *Outputs:* Mode-gating signal that flips Pulse cadence to daily and unlocks Year-4-only features.
- *Behaviour:* Auto-activates at start of Sem 7. Mock interview slots and resume polish features unlock here, not earlier.
- *UX surface:* Pulse + Year 4 dashboard.
- *Edge cases:* Student starting late (Sem 7 join) → mode auto-activates regardless of when they registered.

---

## Prioritization for Engineering (MoSCoW)

Effort scale: S (1-2 wks), M (3-6 wks), L (6-12 wks). Impact scale: Low / Med / High / Critical.

### MUST HAVE — release blockers

| Feature | Effort | Impact | Reasoning |
|---|---|---|---|
| S1 College Recruitment Data Ingester | L | Critical | The spine. Every downstream feature reads from this. |
| S2 Branch Tree Builder | M | Critical | Defines which paths exist per college. |
| M1 Smart Portfolio | L | Critical | Data layer for Resume, Score, Pulse, everything. |
| Q1 Foundation Quest Track | M | Critical | Entry point — every student starts here. |
| Q2 Branched Quests | L | Critical | The growth machine itself. |
| Q6 Real Rewards Catalogue & Redemption | L | Critical | Without rewards, quest completion crashes by Month 2. |
| P1 Pulse | L | High | Display surface. Quest is invisible without it. |
| M2 Dynamic Resume Builder | M | Critical | The single deliverable the student walks away with. |
| D3 Alignment Output Engine | M | High | At every fork, decides where the student goes next. |
| Q5 Quest Variance Logic | M | High | The honesty mechanic. Without goal-post shifts on skips, it is a generic to-do list. |
| P3 Employment Readiness Score Engine | L | Critical | The foundational per-job signal. Recruiter PRD R1 + Sunstone PRD F4 both depend on it. |
| M4 Continuous Job Matching | M | Critical | Without opportunity surfacing, the quest has no terminal goal and quest completion crashes after Foundation. |
| M5 Recruiter Relationship Manager | M | High | Captures outcomes — Score recalibration loop and Sunstone PRD F7 verification both depend on it. |
| SU3 Public Student Profile | M | Critical | The public surface for the Sunstone Verified Credential. Recruiter PRD R1 cannot ship without it. |

### SHOULD HAVE — ship if scope permits or in V1.1

| Feature | Effort | Impact | Reasoning |
|---|---|---|---|
| D1 Story Library | M | High | Big lift to fork decisions. Content-heavy; ship V1 with limited stories per branch. |
| Q3 Main / Side Quest Engine | M | Med | Main-only is shippable. Side-quest mechanic adds nuance. |
| D2 Calibrating Question Bank | S | Med | Launch with 3 questions per branch; full 8-12 bank in fast-follow. |
| P2 Conversational Career Coach | M | Med | Pulse works without it. Real multiplier but not load-bearing. |
| M3 Real-Time Recruiter Tailor | M | High | Multiplies the value of P3 + M2 at campus recruitment events. M2 default-tailoring covers the baseline. |

### COULD HAVE — defer without losing core value

| Feature | Effort | Impact | Reasoning |
|---|---|---|---|
| Q4 Skill Transferability Engine | M | Med | Quest-switching is rare in the first 6 months. Static rebuild ships first. |
| SU1 Counsellor Connect Nudge | S | Med | Don't ship until counsellor capacity is confirmed — nudge dead-ends otherwise. |
| SU2 Placement-Year Mode | M | Med | Only impacts Year-4 cohort. Activate when pilot cohort hits Sem 7. |

### WON'T HAVE (this version)

- All Sunstone-internal operating console features (covered in Sunstone PRD)
- Optional Recruiter Lookup Tool, ATS Enrichment Layer beyond Workday (covered in Recruiter PRD as V1.x)
- LinkedIn badge integration for the credential (V1.x)

### Highest-leverage build calls

- **Critical path:** S1 → S2 → M1 → Q2 → P3 → SU3. Spine feeds portfolio, portfolio feeds Score, Score lives on the public credential surface. Without this chain, nothing downstream (resume, matching, recruiter funnel) has a defensible signal.
- **Biggest single risk:** P3 Score Engine — eval gates are heavy (predictive validity, bias, drift, calibration) and the formula owns the entire thesis. Build eval infra before formula iteration.
- **Second biggest risk:** Q6 Real Rewards — large effort + external reward-platform partnership dependency.
- **Best ROI fast-ship:** D2 (S effort, Med impact).
- **Most deferrable:** SU2 — narrow Year-4 audience; pilot may not include Year-4 cohort. M3 also deferrable behind M2's default role-level tailoring.

---

## Prioritization for QA (MoSCoW)

Risk = severity if the feature breaks in production. Coverage cost = QA effort required.

### MUST QA — release blockers

| Area | Risk | Coverage Cost | What must be tested |
|---|---|---|---|
| S1 → S2 data flow | Critical | High | Per-college isolation; recruiter de-dup; missing-data fallback; delta freshness |
| M1 Smart Portfolio integrity | Critical | High | Every quest event captured exactly once; no duplicates; no losses on crash/retry; deterministic conflict resolution; version history |
| Q6 Real Rewards Redemption | Critical | High | No double-redemption; inventory race conditions; partial-failure rollback; fraud detection |
| M2 Dynamic Resume correctness | Critical | Med | Every line traces back to verifiable M1 entry; no fabricated content; role-relevance filter; ATS-readable text |
| DPDP / Student PII security | Critical | High | Consent flows; encryption at rest + in transit; access controls; right-to-erasure |
| P3 Score correctness + bias + calibration | Critical | High | Predictive validity within tolerance; no demographic skew; confidence calibrated; rollback works on formula promotion |
| SU3 Credential signing + consent enforcement | Critical | High | Anti-tamper signature; revocation flow on consent withdrawal; no PII leak via credential URL |
| M5 Outcome integrity | Critical | High | Application status accurate; Day-14 ghosting auto-close deterministic; outcome events feed downstream verification cleanly; no double-counting |
| Pulse delivery (multi-channel) | High | Med | Push + WhatsApp + email all deliver; no duplicates; mode-gating works |
| Quest completion → reward credit | High | Med | Idempotent crediting; no points lost on partial completion; rollback on peer-verification reversal |

### SHOULD QA — ship if practical

Q3 promotion flow · Q4 evidence re-scoring · D1 story surfacing · D3 alignment correctness · P2 RAG accuracy (no fabrication) · Q5 variance ratios and goal-post shifts · M3 recruiter-tailor trigger correctness · M4 ranking quality and stage-gated filtering.

### COULD QA — diminishing returns

SU1 trigger conditions · SU2 auto-activation · performance under load.

### WON'T QA (this version)

Full cross-browser matrix · Full WCAG audit · Internationalisation · Reward-platform deep edge cases.

### Highest-leverage QA bets

- **S1 → S2 → M1 → P3 data integrity chain** — corruption here breaks every feature downstream including the public credential.
- **P3 Score eval gates** — predictive validity, bias, calibration — a wrong Score at scale destroys the entire recruiter-side thesis. Eval is heavier than feature build.
- **SU3 credential signing** — a forged Sunstone credential destroys trust permanently. Anti-tamper must be airtight.
- **Q6 rewards** — externally visible, fraud-prone, trust-eroding if broken.
- **M2 Resume correctness** — single student-facing artefact recruiters see. A wrong line is reputation damage.

---

## Events We Need to Track

### Account & onboarding

| Event | Fired when | Key properties | Why |
|---|---|---|---|
| `account_created` | Student first registers | user_id, college_id, semester, stream | Cohort tracking, baseline |
| `onboarding_completed` | First-time flow finished | user_id, picked_branch, time_to_complete | Activation funnel |
| `branch_picked` | Main quest branch selected | user_id, branch_id, is_main, source_fork_id | Branch distribution; H1 validation |
| `branch_switched` | Main quest direction changed | user_id, from_branch, to_branch, evidence_carried_pct | Skill transferability validation |
| `side_quest_added` | Side quest activated | user_id, branch_id, college_supported (bool) | Side quest engagement |
| `side_quest_promoted_to_main` | Side becomes main | user_id, branch_id, reality_check_shown | Reality-check acceptance |

### Quest engine

| Event | Fired when | Key properties | Why |
|---|---|---|---|
| `quest_task_served` | Cron surfaces a task | user_id, task_id, branch_id, difficulty, day_in_quest | Variance distribution validation |
| `quest_task_started` | Student opens the task | user_id, task_id, time_to_start | Engagement |
| `quest_task_completed` | Student finishes | user_id, task_id, time_taken, peer_verified | Primary success signal |
| `quest_task_skipped` | Task missed past deadline | user_id, task_id, days_overdue | Skip behaviour; goal-post validation |
| `goal_post_shifted` | Timeline recomputes after skip | user_id, days_added, new_projection | Honesty mechanic observability |
| `peer_verification_submitted` | Student rates another student's output | user_id, target_task_id, rating | Karma + portfolio verification |
| `quest_branch_completed` | All tasks in a branch finished | user_id, branch_id, total_time | Branch completion rate |

### Rewards

| Event | Fired when | Key properties | Why |
|---|---|---|---|
| `points_earned` | Brownie points credited | user_id, points, source_task_id, milestone | Reward dispense rate |
| `reward_redeemed` | Student redeems | user_id, reward_id, points_spent, value_inr | Redemption rate; reward economics |
| `reward_view` | Catalogue opened | user_id, catalogue_category | Engagement |
| `reward_redemption_failed` | Inventory empty or fraud check tripped | user_id, reward_id, failure_reason | Platform health |

### Portfolio + Resume

| Event | Fired when | Key properties | Why |
|---|---|---|---|
| `portfolio_entry_added` | New evidence enters M1 | user_id, entry_id, source, role_tags, skill_tags | Portfolio growth velocity |
| `portfolio_entry_verified` | Peer verification confirmed | user_id, entry_id, verifier_count | Trust signal |
| `resume_generated` | M2 produces resume | user_id, target_role, num_entries | Resume usage |
| `resume_downloaded` | Student downloads | user_id, target_role, format | Outcome signal — they are applying |

### Decision support

| Event | Fired when | Key properties | Why |
|---|---|---|---|
| `fork_reached` | Decision fork hit | user_id, fork_id, available_branches | Decision funnel |
| `story_viewed` | Story card opened | user_id, story_id, branch_id, time_on_story | Story Library utility |
| `calibrating_question_answered` | Question answered | user_id, question_id, response | D2 fit signal |
| `alignment_output_shown` | D3 renders | user_id, fork_id, fit_pcts | D3 effectiveness |
| `screening_test_taken` | Optional screening attempted | user_id, role_id, score | D3 conversion |

### Display & engagement

| Event | Fired when | Key properties | Why |
|---|---|---|---|
| `pulse_delivered` | Pulse pushed | user_id, channel, mode | Delivery health |
| `pulse_opened` | Student opens Pulse | user_id, channel, time_since_delivery | Primary engagement metric |
| `pulse_action_taken` | Student acts on surfaced task | user_id, task_id | Action-on-task rate |
| `coach_query_asked` | Career Coach query | user_id, query_intent, response_used | P2 utility |

### Support

| Event | Fired when | Key properties | Why |
|---|---|---|---|
| `counsellor_nudge_surfaced` | SU1 trigger fires | user_id, trigger_reason | Nudge logic |
| `counsellor_session_booked` | Slot booked | user_id, slot_id | Counsellor utilisation |
| `counsellor_session_completed` | Session ends | user_id, slot_id, satisfaction_rating | Counsellor effectiveness |

### Outcome (the metrics that matter most)

| Event | Fired when | Key properties | Why |
|---|---|---|---|
| `application_submitted` | Student applies | user_id, role_id, recruiter_id, score_at_apply | M5 funnel; outcome attribution |
| `interview_scheduled` | Recruiter responds positively | user_id, role_id, days_to_response | Recruiter SLA |
| `interview_completed` | Interview happens | user_id, role_id, outcome | Funnel |
| `offer_received` | Recruiter extends offer | user_id, role_id, salary, accepted | Master hypothesis signal |
| `placement_confirmed` | Student accepts | user_id, role_id, company, salary, days_from_signup | Pay-After-Placement revenue |

### System / backend

| Event | Fired when | Key properties | Why |
|---|---|---|---|
| `college_data_ingested` | S1 batch run | college_id, records_count, status | Spine health |
| `branch_tree_rebuilt` | S2 regenerates | college_id, num_branches, dropped_branches | Spine health |
| `score_recomputed` | P3 batch or real-time recompute | scope, num_records, trigger (nightly / event) | Score freshness |
| `credential_issued` | SU3 issues a new credential URL | student_id, role_id, score, credential_url | Credential issuance rate |
| `credential_consent_changed` | Student toggles consent on a credential | student_id, credential_id, new_state | Consent + DPDP audit |
| `opportunity_surfaced` | M4 surfaces a job to the student | user_id, opportunity_id, role_id, score, stage | Matching effectiveness |
| `opportunity_clicked_apply` | Student clicks Apply on a surfaced opportunity | user_id, opportunity_id, deep_link | M4 → M5 funnel |
| `recruiter_tailor_prompt_shown` | M3 surfaces a tailoring prompt | user_id, recruiter_id, role_id, days_to_arrival | M3 trigger rate |
| `recruiter_tailor_prompt_accepted` | Student accepts the tailor prompt | user_id, recruiter_id, resume_updated | M3 effectiveness |
| `drift_alert_fired` | Drift monitoring triggers | metric, deviation | Score quality watchdog |

### Volume + infra

- ~50-200 events per student per active week → ~1M-4M events per week at full scale
- Real-time streams required for `quest_task_completed` and `reward_redeemed` (anti-fraud + reward debit)
- Batch acceptable for ingest events (`college_data_ingested`, `branch_tree_rebuilt`)
- Critical events for dashboards: `quest_task_completed`, `points_earned`, `pulse_opened`, `application_submitted`, `placement_confirmed`

---

## Design Specs

A brief for Figma wireframes. Android + Web, both first-class from V1.

### Design philosophy

The product is a long, honest journey through college toward a real job. It is not a productivity app, not a learning app, not a dashboard. It is a quiet, steady companion that tells the student the truth about where they are and what to do next. The design must feel calm, deliberate, and adult — never gamified in a juvenile way, never noisy, never manipulative.

If we got the design right, the student would describe the product as *"the thing that finally made sense of my four years."* Not *"the app that nags me."*

### First principles

1. **Calm clarity over visual density.** Whitespace, large type, one task per screen.
2. **The journey is the hero, not the dashboard.** Progress, growth, and the path ahead are the visual story. Metrics serve the journey.
3. **Honesty is the design.** Skips slide the timeline visibly. The system never softens reality with mascots or false reassurance.
4. **Stories before labels.** Real human narratives precede every abstract category.
5. **Rewards are real and visible.** Cash-equivalent rewards are part of the loop, not a hidden settings page.
6. **Voluntary social.** Streaks, leaderboards, comparison — all opt-in.
7. **No surveillance, no shame.** No parent dashboards. No public streak-break humiliation.
8. **Cross-platform parity, surface-appropriate density.** Android leans daily-action. Web leans portfolio depth + fork decisions. Neither is a stripped-down version of the other.

### Voice and tone

- **Calm.** Older-sibling voice. Never hype coach.
- **Direct.** Bad news arrives unsoftened. *"Your college hasn't hired for this role in three years."*
- **Plain.** No jargon. Score, streak, branch, quest, fit, reward.
- **Specific.** *"You missed three tasks this week. Your placement timeline moved back nine days."*
- **Local.** Hinglish allowed in soft contexts; headlines stay English.

### Visual system (conceptual)

- **Typography:** Display weight reserved for hero number. Inter or equivalent humanist sans as workhorse. Two type roles per screen max.
- **Colour:** Warm off-white base, deep neutral text. One accent for progress. One reserved colour for honest-truth moments (used sparingly).
- **Spacing:** 8pt grid. Generous vertical rhythm. Pulse has one focal element at 60-70% visual weight.
- **Iconography:** Custom, geometric, line-weight consistent. Reward icons feel tactile.
- **Motion:** Slow and deliberate. Goal-post shift = 800ms, not 200ms. No bouncy springs, no confetti.

### Surface map

- **Android (the daily surface):** today's task, Pulse, quick reward check, Career Coach. Sessions 2-5 min, task-driven. WhatsApp delivery feeds users in.
- **Web (the decision + craft surface):** branch fork decisions, Story Library, Smart Portfolio review, Resume Builder, alignment outputs. Sessions 10-30 min, reflective.

Same identity. Same component vocabulary. Same voice. Density and entry points differ.

### Key screens

**Onboarding (3 screens, ~60s total)**
- S1: name + college + semester (auto-fetched from SSO; student confirms)
- S2: where are you now — 3 honest options as cards (drifting / planning a lot doing nothing / I know what I want)
- S3: pick a starting branch from college's main quest tree — 3-5 visual cards with story snippets
- Avoids: career-goal dropdowns, mandatory photos, personality quizzes

**Pulse — the home, the heartbeat**
- Single screen, no scroll
- Top: today's task (large, clear context, primary CTA)
- Middle: Score (one big number), streak, points balance
- Bottom: opt-in peer rank, opt-in leaderboard tap-in, ambient timeline strip
- Avoids: notification carousels, news, other students' achievements

**Branch Fork Decision (Web-led)**
- Top half: 3-5 alumni stories with photo, role, college tier, quote
- Middle: D2 calibrating questions, 2-3 at a time, adaptive
- Bottom: D3 alignment bars — fit % per role, gap to close, alternatives. Always 2+ paths surfaced
- Footer: "Continue with [picked branch]" + secondary "Tell me more about [other branch]"
- Avoids: single highlighted "best fit." Countdown timers. Force to choose now.

**Quest Detail / Today's Task**
- Header: task title, expected time, position in branch arc
- Body: brief context, inputs needed, submission area
- Footer: "Mark done" + "Save and resume later"
- Avoids: full 24-task list. One task at a time.

**Smart Portfolio (Web-primary)**
- Chronological feed, newest first
- Each entry: title, role tag, skill tags, peer verification badge, date
- Filters by role / skill / branch; privacy toggle per entry (private default V1)
- Avoids: manual entry. Every line is engine-generated.

**Dynamic Resume Builder (Web-primary)**
- Left rail: portfolio entries auto-filtered for target role
- Right pane: live formatted resume preview
- Top selector: target role dropdown
- Footer: download PDF / ATS text
- Avoids: free-text editing. Resume is the portfolio, formatted.

**Rewards Catalogue**
- Grid of partner rewards: gift cards, vouchers, brand items
- Each card: image, name, points cost, partner
- Filter by category + affordability
- Tap → redemption flow → confirmation
- Avoids: loot boxes, mystery rewards, time-limited urgency tactics.

**Side Quest Promotion Modal (the hardest moment)**
- Headline: *"You want to make [side quest] your main path?"*
- Body: brutal-honesty reality check — college recruiter history, projected outcome vs main, *"you'd walk this one alone."*
- Two equal-weight CTAs: "Yes, promote it" + "Keep as side quest"
- Avoids: making side path visually inferior, scolding, hiding the data.

**Counsellor Connect Nudge (Pulse-inline card)**
- Soft language: *"The last few days have been heavy. Want to talk to a counsellor at Sunstone?"*
- One CTA + equal-weight dismiss
- Avoids: persisting across sessions if dismissed.

### Component inventory (Figma library targets)

Quest card · Score badge · Streak counter · Points balance + reward CTA · Peer rank bar · Story card · Alignment bar · Reality-check modal · Portfolio entry card · Resume preview pane · Counsellor nudge card · Timeline strip · Reward catalogue card.

### State and edge principles

- **Empty states are honest.** *"You have no portfolio entries yet. Start your first quest task."*
- **Error states explain.** *"Reward inventory is empty for this item. Try another."*
- **Loading <800ms** — show skeleton, not spinner.
- **Offline graceful.** Pulse renders last-known state offline; submissions queue.

### Platform notes

- **Android:** Material 3 baseline with custom type + colour. Notifications + WhatsApp delivery critical. Test on Redmi 9, not Pixel.
- **Web:** Mobile single-column; desktop two-column (Portfolio + Resume primary). Min target 1280×720.
- **Both:** Dark mode V1. WCAG AA baseline. Reduced motion respected.

### Starting points for Figma

When wireframing begins, start with **the Pulse** and **the Branch Fork Decision** screens — the two most load-bearing surfaces. They lock the visual system for everything else.

---

## Assumptions

### About the system

- **Per-college recruitment data is rich enough to build a meaningful branch tree.** If a college has 3-5 recruiters and 2-3 role types per year, the tree is too sparse for meaningful matching.
- **Foundation skills (Excel, Power BI, SQL, AI agent usage) are stable across role categories.** We're betting these remain useful for entry-level analyst across 2-3 cohort cycles. If the foundation skill set shifts annually, content maintenance cost explodes.
- **Sunstone's existing alumni base can populate a meaningful Story Library.** Stories that resonate need to be from the student's own college first, tier-matched second. If Sunstone has few placed alumni in non-default roles (e.g., PM, design), the Story Library is thin where it matters most.
- **The reward platform partnership can be operated at the unit economics required.** A 20K-student base × monthly redemptions × ₹500 average reward = significant spend. We're assuming Sunstone is willing to fund this and that a partner like Xoxoday can deliver redemption at scale.

### About the team

- **Engineering can build the spine (S1+S2+M1) in parallel with the quest engine (Q1-Q6).** If teams have to serialise on the spine before quest content can be authored, V1 slips by 3-4 months.
- **Content team can produce sufficient Story Library + Calibrating Question Bank content for V1 pilot.** Story authoring is human-led; bottleneck is here, not engineering.
- **Counsellor capacity at Sunstone can support a moderate volume of nudge-driven bookings.** If counsellors are at 90% utilisation today, SU1 has nowhere to route students.

---

## Trade-offs

1. **College-data spine over generic job universe** — picked grounding the quest in each college's actual recruiter history instead of showing every student the same abstract job list. We get honest, winnable paths; we lose richness at smaller colleges with thin recruitment data.

2. **Brutal honesty on side quests over softened messaging** — picked telling students plainly that their college doesn't recruit for their dream instead of letting them hope quietly. We earn long-term trust; we may lose ambitious students who go to competitors that overpromise.

3. **Strava-honest variance over Duolingo-cute gamification** — picked making consequences visible (goal post slides on skip) instead of soft "try again tomorrow!" encouragement. We get adult-respect engagement; we lose students who find honest feedback discouraging.

4. **Real cash-equivalent rewards over symbolic points/badges** — picked actual gift cards and vouchers instead of virtual currency or prestige alone. We get real motivation through the hardest grind; we take on serious ongoing spend, vendor dependency, and fraud exposure.

5. **Mode-gated engagement over always-on cadence** — picked matching the student's natural attention curve (light Y1-2, active Y3, daily Y4) instead of uniform weekly engagement across all four years. We respect that early-year students aren't ready; we lose the chance to catch problems sooner.

6. **Auto-generated resume over manual editing** — picked making every line trace to a peer-verified portfolio entry instead of letting students add free-text content. We get a resume recruiters can trust; we lose the ability to capture legitimate work the system didn't see.

7. **No parental dashboards or authority surveillance** — picked student autonomy and dignity over a retention lever that uses parents/teachers as pressure. We get a product students *tell friends about*; we give up the surveillance-based retention boost that snitching mechanics would have provided.

8. **Android + Web both V1 over Android-only first** — picked shipping both surfaces as first-class day one instead of phone-first and web-later. We get full coverage (Web handles forks + portfolio depth, Android handles daily action); we pay doubled engineering and parity-maintenance cost.

9. **Pulse as a display layer over Pulse as the product** — picked making the quest the actual product and Pulse the surface that shows its state, instead of leading with Pulse as the headline dashboard. We get engagement rooted in real work; we lose the easier-to-demo "weekly career-readiness dashboard" positioning.
