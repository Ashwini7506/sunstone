# Sunstone PRD — Internal Operating Layer

## Objective

**To turn the student-data flywheel into actionable internal infrastructure for Sunstone's placement, ops, leadership, and counsellor teams — so they can scale placement-rate gains across 50+ partner colleges without scaling ops linearly, defend every recommendation with audit-grade data, and sell Sunstone to new partner colleges with quantified proof.**

That is the why. Every internal feature exists to deliver that — visibility into student journeys at scale, intervention surfaces for at-risk students, version control on the Score formula, sales-ready aggregate metrics per campus.

---

## Problem

### Two people who need this system to work

**Priya — Placement Coordinator, one campus, ~400 students.** Spends 60% of her week in Excel chasing status updates; can't tell which students are at risk or which fit which recruiter until a panicked student walks into her office.

**Rakesh — Head of Placements, Sunstone HQ, 50+ campuses.** Manages 50 coordinators with 50 spreadsheets, no real-time multi-campus view; the CEO asks how the quarter is tracking and the answer takes him 3 days.

### What this product must do

- Give every internal team real-time visibility into student / cohort / campus health across all 4 data pipelines (engagement, academic, happiness, employability), with drill-down — no SQL required
- Surface at-risk students proactively so Priya intervenes this week, not next month
- Make every Score, recommendation, and ranking traceable and versioned — no black box
- Run the Outcome Feedback Loop — placements feed back into the Score formula so it sharpens with every cohort
- Watch for Score drift and data quality issues so the system never quietly goes wrong

### What this product is NOT

- Not the student-facing surface (separate PRD)
- Not the recruiter-facing surface (separate PRD)
- Not a replacement for partner-college curriculum redesign — that is a different Sunstone product entirely

---

## Hypothesis

**If Sunstone's placement, ops, and leadership teams have one place to see everything happening with students and recruiters across all 50+ campuses — anchored to four data pipelines (engagement, academic, happiness, employability) — they can lift placement rate at every campus without hiring more people.**

### What we are trying to achieve

- **Anyone at Sunstone can see live placement data for every campus in one screen** — CEO asks a question, answer in 5 minutes instead of 3 days
- **Catch struggling students two weeks earlier than today** — placement coordinators get a weekly at-risk list, not a panic call
- **Catch the Score going wrong in 2 weeks, not 3 months** — placement outcomes feed back and recalibrate automatically
- **Same team handles more students** — manual coordination and reporting work moves into the system, ops cost per placement drops as student count grows

---

## Features (Engineering Spec)

### Data Pipelines (one per measurable dimension)

**F1 — Engagement Pipeline**
- *What it does:* Captures all student-side quest and product activity in real-time — Pulse opens, task starts / completes / skips, reward events, session frequency, days-since-last-active.
- *Inputs:* Student-side event stream.
- *Outputs:* Normalised per-student engagement record updated near-real-time.
- *Behaviour:* Streaming ingest, idempotent writes, 24-hour rollups for cohort views.
- *UX surface:* None directly — feeds the unified console.
- *Edge cases:* Event burst (reward redemption rush) → backpressure handling, no event loss.

**F2 — Academic Performance Pipeline**
- *What it does:* Captures academic signals — course performance, attendance, course outcomes, skill demonstrations, exam scores.
- *Inputs:* LMS, partner-college academic systems, in-class assessment data.
- *Outputs:* Normalised per-student academic record with course-level granularity.
- *Behaviour:* Batch ingest (daily) with delta updates after grading events. Canonical-ID resolution across Sunstone + partner LMS.
- *UX surface:* None directly — feeds the unified console.
- *Edge cases:* Conflicting grades between Sunstone LMS and partner-college LMS → canonical resolution rule + manual override queue.

**F3 — Happiness Index Pipeline**
- *What it does:* Captures campus-level and student-level sentiment — NPS-style surveys, in-app feedback, support-ticket sentiment, drop-off rates, counsellor session ratings.
- *Inputs:* Periodic survey responses, in-app feedback events, support system data, counsellor session feedback.
- *Outputs:* Normalised happiness signals at student and campus aggregate levels.
- *Behaviour:* Mixed ingest — streaming for in-app sentiment events, batch for periodic surveys. Sentiment scoring runs as a separate model pass.
- *UX surface:* None directly — feeds the unified console.
- *Edge cases:* Low survey response rate at a campus → confidence flag attached to that campus's happiness signal, not silent low scoring.

**F4 — Employability Pipeline**
- *What it does:* Captures the system's output measurement — per-job-role Score, role-fit deltas, interview readiness, distance-to-placement, placement outcomes.
- *Inputs:* Score Engine outputs, quest output quality, peer ratings, Karma, placement outcomes.
- *Outputs:* Per-student employability record across the role taxonomy.
- *Behaviour:* Recomputed nightly across the active cohort; real-time on quest-output events that materially shift the Score.
- *UX surface:* None directly — feeds the unified console.
- *Edge cases:* Score recompute triggered while previous compute is still running → idempotent, deduplicated, last-write-wins.

### AI Content Layer

**F5 — Quest Generation Model + HITL Review Workflow**
- *What it does:* AI generates quest content, Story Library content, and calibrating questions per branch. Every piece of generated content goes through a human review step before publishing.
- *Inputs:* College recruitment data, role skill taxonomies, pipeline signals (F1–F4).
- *Outputs:* Reviewed, published quest items / stories / questions — versioned and audit-tracked.
- *Behaviour:* AI generates → automated factuality + bias eval → HITL human review queue → approved content publishes → drift monitoring on live content. HITL is the default workflow, not the exception.
- *UX surface:* Internal model-ops console (eval, tuning, version control) + HITL review queue console for content reviewers.
- *Edge cases:* HITL queue backs up beyond SLA → new content generation pauses until the queue clears. No silent auto-publish under any condition.
- *Eval + acceptance criteria:*

| Criterion | Threshold | Method | Acceptance Gate |
|---|---|---|---|
| Factuality (claims match role/skill data) | ≥ 95% | LLM-as-judge + 200-item human-labelled golden set | Below → content held for review (default) |
| Hallucination rate | < 2% | Automated factuality eval + manual sampling | Above → block model version promotion |
| Bias / fairness | No statistically significant demographic skew | Cohort-comparison eval | Above tolerance → model rolled back |
| HITL reviewer agreement | ≥ 90% on accept/reject decisions | Inter-reviewer agreement audit on randomly sampled items | Below → reviewer training + rubric tightening |
| HITL review SLA | < 48 hr from generation to decision | Production monitoring | Breach → new-content generation pauses |
| Drift (output distribution change cohort-over-cohort) | Detected within 14 days of cohort outcomes landing | KS test + calibration check | Detected → retrain queue + alert |
| Legal-review pass rate | 100% on 50-item sampled batch per quarter | Legal review | < 100% → blocked from auto-publish |

### Unified Internal Operating Console

**F6 — Unified Internal Operating Console (with persona-scoped views)**
- *What it does:* One underlying system serving placement-team views built on shared infrastructure, components, and data plumbing. Each persona gets a home view designed for their job — anchored to the 4 data pipelines (engagement, academic, happiness, employability) feeding through.
- *Persona views:*
  - **Coordinator view (Priya):** at-risk student list for her campus, intervention tracker, recruiter pipeline state, one-click counsellor referral. Reads from all 4 pipelines for that one campus.
  - **Multi-Campus view (Rakesh):** 50+ campus tile grid with per-campus pipeline scorecard (Engagement %, Academic %, Happiness %, Employability %) on every tile. Drill-down to campus → cohort → student. Compare-mode for 3-5 campuses side-by-side.
- *Inputs:* F1, F2, F3, F4 pipelines + outcome data + recruitment data.
- *Outputs:* Persona-scoped views rendered on demand, role-based access control on every field.
- *Behaviour:* Single architecture, modular components shared across views, persona view selection based on user role. Real-time refresh on most panels.
- *UX surface:* Web-primary (1440+), Android companion for Coordinator at-risk check-ins.
- *Edge cases:* User has multiple roles (e.g., coordinator + leadership) → view switcher available; never mixed-context within one panel.

### Cross-cutting Operational Layer

**F7 — Outcome Recording Workflow**
- *What it does:* Captures placement outcomes (offer / no offer / accepted / declined / salary) with multi-source verification, feeds the Employability Pipeline.
- *Inputs:* Coordinator submissions, recruiter confirmations, student self-reports — cross-checked.
- *Outputs:* Verified outcome record per student per role.
- *Behaviour:* Multi-source verification before recording. Disputes flagged for manual review. Verified outcomes feed F4 Employability + Score recalibration.
- *UX surface:* Coordinator submission form (within Unified Console) + leadership-level review queue.
- *Edge cases:* Conflicting reports → quarantine until resolution; no Score recalibration on disputed outcomes.

**F8 — Drift + Data Quality Monitoring**
- *What it does:* Watches for Score drift, pipeline data quality issues, AI model hallucination rates, reward fraud signals across all four pipelines + F5 model + outcome flows.
- *Inputs:* All pipelines + model outputs + reward events.
- *Outputs:* Alerts with runbook links, severity classification.
- *Behaviour:* Statistical drift detection (KS test, calibration checks) per pipeline. Threshold-based + anomaly-based alerts. Each alert ships with a remediation runbook.
- *UX surface:* Ops alert console (within Unified Console) + Slack / email integrations.
- *Edge cases:* Repeated low-severity alert from same source → auto-grouped, single notification.

**F9 — DPDP + Audit View**
- *What it does:* Student PII access logs, formula change history, consent state per student, right-to-erasure workflow.
- *Inputs:* All data access events, formula version events, consent capture events.
- *Outputs:* Compliance-ready audit log + per-student consent state.
- *Behaviour:* Immutable log. Right-to-erasure triggers cascade across all pipelines + AI model retraining-data exclusion. Quarterly compliance report auto-generated.
- *UX surface:* Legal + DPO console (within Unified Console).
- *Edge cases:* Erasure request from a placed student → outcome data anonymised but retained for Score calibration (legal review).

## Engineering Prioritization (MoSCoW)

Effort scale: S (1-2 wks), M (3-6 wks), L (6-12 wks). Impact scale: Low / Med / High / Critical.

### MUST HAVE — release blockers

| Feature | Effort | Impact | Reasoning |
|---|---|---|---|
| F1 Engagement Pipeline | L | Critical | High-volume real-time spine; every internal surface + AI model reads engagement state |
| F2 Academic Performance Pipeline | M | Critical | Academic signals feed Score, at-risk detection, and college aggregates |
| F4 Employability Pipeline | L | Critical | The system's own output measurement — without it, nothing downstream is honest |
| F5 Quest Generation Model + HITL | L | Critical | AI content + human review is the load-bearing content engine; HITL is non-negotiable |
| F6 Unified Internal Operating Console (Coordinator + Multi-Campus views) | L | Critical | The persona-scoped surface internal teams actually use daily |
| F7 Outcome Recording Workflow | M | High | Without verified placement outcomes, the feedback loop dies and Score never sharpens |
| F8 Drift + Data Quality Monitoring | M | High | Pipelines silently going wrong is the single biggest risk |

### SHOULD HAVE — ship if scope permits

| Feature | Effort | Impact | Reasoning |
|---|---|---|---|
| F3 Happiness Index Pipeline | M | High | Real differentiator, but Sunstone has survived without happiness signal until now. Can launch with manual surveys + add pipeline in fast-follow |
| F9 DPDP + Audit View | M | High | Legal exposure if missing, but core compliance can be served by manual audit short-term |

### COULD HAVE — defer without core value loss

| Feature | Effort | Impact | Reasoning |
|---|---|---|---|
| Advanced sentiment-NLP layer on F3 | M | Med | V1 can use basic survey aggregation; deep sentiment scoring waits for V1.x |
| Compare-mode (3-5 campuses pinned side-by-side) in Multi-Campus view | S | Low | Single-campus view ships first; comparison is V1.x polish |

### WON'T HAVE (this version)

- Generic BI for arbitrary queries beyond placement workflow
- Authority-surveillance reporting (parents, external bodies)
- Curriculum-design tools for partner colleges
- Recruiter-facing dashboards (Recruiter PRD)

### Highest-leverage build calls

- **Critical path:** F1 + F2 + F4 (pipelines) → F5 (AI content with HITL) → F6 (Unified Console). Pipelines unlock everything; the console is the highest-frequency surface.
- **Biggest risk:** F5 — AI-generated content with HITL has both quality AND throughput risk (HITL queue backups). Build eval + HITL infra together, not sequentially.
- **Best ROI fast-ship:** F7 Outcome Recording — small effort, gates the entire feedback loop.
- **Most deferrable:** F3 Happiness Index — real value but Sunstone survives without it for V1; manual survey aggregation as fallback.

---

## QA Prioritization (MoSCoW)

Risk = severity if the feature breaks in production. Coverage cost = QA effort required.

### MUST QA — release blockers

| Area | Risk | Coverage Cost | What must be tested |
|---|---|---|---|
| F1, F2, F3, F4 pipeline integrity | Critical | High | Every event/signal captured exactly once per pipeline; no losses on burst load; canonical-ID resolution deterministic; cross-pipeline reconciliation correct |
| F5 AI content quality + HITL throughput | Critical | High | Hallucination <2%; factuality eval; HITL queue SLA enforced; no silent auto-publish under any condition |
| F6 Unified Console correctness | Critical | High | Persona-scoped access enforced; at-risk list ranking matches input signals; intervention status persists; multi-campus pipeline scorecards match underlying pipeline data |
| F7 Outcome Recording integrity | Critical | High | Multi-source verification before recording; disputed outcomes quarantined; no Score recalibration on unverified outcomes; idempotent ingestion |
| DPDP / Student PII security | Critical | High | Consent state enforced at every access; PII access logs immutable; right-to-erasure cascades cleanly across all four pipelines; audit trail tamper-proof |
| F8 alerting accuracy | High | Med | Drift detection fires on real drift, not noise; runbook-linked alerts; no silent-fail conditions |

### SHOULD QA — ship if practical

| Area | Risk | Coverage Cost | What should be tested |
|---|---|---|---|
| F6 Multi-Campus view drill-down | Med | Med | Drill-down correctness at every level; sparse-data placeholder behaviour; compare-mode integrity |
| F9 DPDP + Audit log | High | Med | Immutability; complete capture of access + formula events; quarterly report accuracy |

### COULD QA — diminishing returns

| Area | Risk | Coverage Cost | What could be tested |
|---|---|---|---|
| Performance under peak load | Med | High | Pipeline burst handling at 10x baseline |
| Cross-browser matrix beyond top 3 desktop | Low | Med | Chrome / Safari / Edge baseline; Firefox + others in V1.x |
| Internationalisation | Low | Low | English-only V1; Hindi / regional in V1.x |

### WON'T QA (this version)

- Full Android coverage of every persona view (only Coordinator view on Android)
- Generic BI edge cases
- Reward fraud deep edge cases (smoke test + escalation runbook only)
- Penetration testing beyond DPDP baseline (security audit deferred to V1.x)

### Highest-leverage QA bets

- **Cross-pipeline integrity (F1–F4)** — one bug in any pipeline corrupts every persona view downstream. Test the four pipelines together, not in isolation.
- **F5 AI content + HITL** — hallucinated content reaching students destroys trust; HITL queue backups silently delay content. Test eval *and* throughput.
- **F7 Outcome integrity** — corrupted outcomes silently break the Score for future cohorts. Multi-source verification must be airtight.
- **DPDP** — single largest legal exposure; staff a dedicated reviewer for V1.

---

## Events We Need to Track

### Pipeline ingestion

| Event | Fired when | Key properties | Why |
|---|---|---|---|
| `engagement_event_ingested` | F1 (Engagement) receives a student-side event | event_type, student_id, latency_ms, source | Pipeline health, latency |
| `academic_event_ingested` | F2 (Academic) receives an academic signal | signal_type, student_id, course_id, source | Academic pipeline health |
| `happiness_event_ingested` | F3 (Happiness) receives a sentiment signal | source (survey/inapp/support/counsellor), student_id, campus_id, value | Happiness pipeline health |
| `employability_event_ingested` | F4 (Employability) receives a Score-affecting signal | signal_type, student_id, role_id, score_delta | Employability pipeline health |
| `pipeline_backpressure_triggered` | Burst load triggers throttling | pipeline_id, queue_depth, duration | Capacity-planning signal |
| `canonical_id_conflict` | Conflicting student record detected | student_id_a, student_id_b, source_systems | Manual resolution queue |
| `pipeline_data_quality_breach` | Data quality check fails | pipeline_id, check_name, severity | Drift / quality monitoring |

### AI content + HITL workflow

| Event | Fired when | Key properties | Why |
|---|---|---|---|
| `quest_content_generated` | F5 produces a new content item | branch_id, content_type, model_version, confidence | Production rate |
| `content_eval_passed` | Automated factuality + bias eval passes | content_id, eval_score | Quality monitoring |
| `content_eval_failed` | Automated eval fails — content blocked | content_id, failure_reason | Hallucination + bias tracking |
| `content_queued_for_hitl` | Content enters human review queue | content_id, reviewer_assigned (if any) | HITL queue health |
| `content_hitl_approved` | Human reviewer approves | content_id, reviewer_id, time_in_queue | HITL throughput + SLA |
| `content_hitl_rejected` | Human reviewer rejects | content_id, reviewer_id, rejection_reason | Reviewer-AI agreement signal |
| `content_published` | Approved content goes live | content_id, branch_id, publishing_user | Audit trail |
| `hitl_queue_sla_breached` | Item exceeds 48-hr SLA in queue | content_id, age_hours | SLA monitoring, generation-pause trigger |
| `model_hallucination_detected` | Eval catches hallucination | content_id, type, severity | Hallucination rate tracking |
| `model_version_promoted` | New version goes live | version_from, version_to, eval_summary | Model ops audit |

### Coordinator view (Priya — inside Unified Console)

| Event | Fired when | Key properties | Why |
|---|---|---|---|
| `at_risk_list_generated` | Weekly list produced | coordinator_id, campus_id, num_students | Delivery health |
| `at_risk_student_acted_on` | Coordinator triages a flagged student | coordinator_id, student_id, action_type | Intervention rate |
| `counsellor_referral_made` | Routed to counsellor | coordinator_id, student_id, slot_id | Referral funnel |
| `intervention_outcome_recorded` | Coordinator closes an intervention | coordinator_id, student_id, outcome | Intervention effectiveness |

### Multi-campus view (Rakesh — inside Unified Console)

| Event | Fired when | Key properties | Why |
|---|---|---|---|
| `dashboard_view_opened` | View opened | user_id, view_id, filter_set | Usage patterns |
| `dashboard_drilldown` | Drilled into campus/cohort/student | user_id, from_level, to_level | Workflow insights |
| `kpi_export_generated` | KPI snapshot exported | user_id, kpi_set, format | Reporting patterns |

### Outcome workflow

| Event | Fired when | Key properties | Why |
|---|---|---|---|
| `outcome_submitted` | Outcome recorded | source_role, student_id, role_id, outcome | Outcome inflow rate |
| `outcome_verified` | Multi-source verification passes | outcome_id, verifiers | Score recalibration gating |
| `outcome_disputed` | Conflicting sources flagged | outcome_id, conflict_type | Quarantine queue |
| `outcome_resolved` | Dispute resolved | outcome_id, resolution, resolved_by | Resolution time tracking |

### Drift + quality alerts

| Event | Fired when | Key properties | Why |
|---|---|---|---|
| `drift_alert_fired` | F8 detects drift | metric, deviation, severity, runbook_link | Score health |
| `data_quality_alert_fired` | Pipeline check fails | pipeline_id, check_name, severity | Pipeline health |
| `reward_fraud_signal` | F8 catches anomalous redemption | student_id, signal_type | Anti-fraud loop |
| `alert_acknowledged` | Ops acks an alert | alert_id, user_id, time_to_ack | Ops response health |
| `alert_resolved` | Alert resolved | alert_id, user_id, resolution_notes, mttr_minutes | MTTR tracking |

### DPDP + audit

| Event | Fired when | Key properties | Why |
|---|---|---|---|
| `pii_access_logged` | Internal user accesses PII | user_id, student_id, fields_accessed, reason | Immutable audit |
| `consent_state_changed` | Student updates consent | student_id, old_state, new_state | Compliance |
| `right_to_erasure_initiated` | Student requests erasure | student_id, requested_scope | Compliance + downstream cascade |
| `right_to_erasure_completed` | Erasure cascade finishes | student_id, systems_affected, retention_exceptions | Completion + legal record |
| `formula_version_changed` | Score formula updated | from_version, to_version, changed_by | Formula audit trail |

### Volume + infra notes

- Pipeline events dominate volume (1M-4M/week at full scale)
- AI model events are lower volume but higher cost-per-event to store + analyse
- DPDP events must land in immutable, tamper-proof storage (separate from analytics warehouse)
- Real-time required for: pipeline ingestion, fraud signals, PII access (compliance)
- Batch acceptable for: KPI exports, formula audits

---

## Design Specs

A brief for Figma wireframes. Web-primary, Android companion only for Coordinator at-risk check-ins.

### Design philosophy

This is a working surface for professionals — not a consumer product. The student-facing system is calm, reflective, story-led. The internal surface is the opposite: dense when it needs to be, fast to scan, designed for people who are paid to make decisions in minutes.

If we got it right, Priya would describe the product as *"the thing that saves me four hours a day."* Rakesh would describe it as *"the first time I actually know what's happening across campuses."* Neither would describe it as *beautiful* — they would describe it as *fast, honest, and out of their way.*

### First principles

1. **Information density over whitespace.** A coordinator handling 400 students wants everything visible in one viewport.
2. **Action-first design.** Every screen has a clear primary action. No read-only screens.
3. **No surprise.** Numbers, alerts, recommendations come with their underlying data one click away. Never a black box.
4. **Honest empty states.** When there is no data, the screen says so. *"This campus has 0 students at risk this week. Check back Friday."*
5. **Audit-first by default.** Every action visible in the log. Every Score change attributable.
6. **Speed over polish.** Sub-2-second load times beat any animation. Trust earned by being faster than Excel.
7. **Persona-scoped views.** Priya (coordinator) and Rakesh (multi-campus lead) each get a home screen designed for their job.
8. **No celebratory language.** Internal tools that try to be cheerful sound condescending.

### Voice and tone

- **Operational.** Speaks like a senior analyst handing a clean report to a peer.
- **Numerical-first.** Headlines are numbers; sentences support them.
- **Honest about uncertainty.** *"Confidence: medium. 2 sources verified."*
- **Compact.** No paragraphs. Bullets, tables, single-line summaries.

### Visual system (conceptual)

- **Typography:** Clean monospace or proportional sans for numerical headlines; humanist sans for body. 14pt body acceptable.
- **Colour:** Neutral grey foundation, two functional accents (healthy / at-risk), one reserved for confirmed/verified state.
- **Spacing:** Tight 4pt grid where data is dense; 8pt grid for layouts.
- **Iconography:** Functional only. Status icons (verified, at risk, in progress, blocked) tiny and consistent.
- **Motion:** Almost none. Instant transitions.

### Surface map

- **Web (primary):** Coordinator + Multi-Campus persona views, Outcome Recording, Drift Alert, DPDP + Audit, Model-Ops + HITL Review. 1440+ desktop.
- **Android (companion for Priya only):** at-risk list + one-tap counsellor referral + intervention status update.

### Key screens

**Coordinator Console — Priya's home.** Header with campus + this-week summary. Left rail filters. Main area: ranked at-risk list with trigger reasons + recommended actions inline. Right rail: active intervention queue. One CTA per row.

**Multi-Campus Dashboard — Rakesh's home.** 50+ campus tiles in a grid; click drills into campus → cohort → student. Compare-mode pins 3-5 campuses side-by-side. PDF + CSV export.

**Outcome Recording.** Submission form: student selector → outcome → verification sources. Multi-source verification status inline. Disputed outcomes route to a separate review queue.

**Drift + Quality Alert Console.** Active alerts table with severity, age, runbook link. Acknowledge / resolve inline. Per-alert detail with trend chart.

**DPDP + Audit View.** Tabbed: PII access log / consent states / formula history / erasure requests. Each tab is searchable + exportable. Read-only.

**Model-Ops Console.** F5 evaluation dashboard: confidence distribution, hallucination rate, review queue. Version control for model + prompts. Eval-set management. Promote-to-live with rollback.

### Components inventory

Health-score tile · At-risk student row · Intervention card · 4-pipeline scorecard mini-tile · Campus comparison tile · Audit log row · Alert card with runbook link · Outcome submission form · Model eval distribution chart · Version control diff view.

### State and edge-case principles

- **Empty states are operational** — *"No queries today. Backlog is empty."* Not "🎉 Inbox zero!"
- **Error states tell you what to do** — *"Pipeline F1 stopped ingesting 12 minutes ago. Open runbook ↗."*
- **Loading <500ms** per panel. Skeleton, not spinner.
- **Stale data is labelled** — every panel shows last-refresh timestamp.

### Platform notes

- Web minimum target: 1440x900. Desktop-first for power users. Mobile web works but secondary.
- Android (Priya only): native, lightweight, at-risk list + intervention actions. No analytics dashboards.
- Dark mode supported but secondary.
- Accessibility: WCAG AA. Internal users include analysts who read these screens for 6+ hours a day; contrast and type sizing matter.

### Starting points for Figma

Start with **the Coordinator Console (Priya)** and **the Multi-Campus Dashboard (Rakesh)** — the two most load-bearing internal surfaces. They lock the visual system for everything else.

---

## Assumptions

- **Sunstone owns or has data-sharing rights to every signal the pipelines need** — LMS, attendance, course outcomes, peer ratings, placement records, in-app sentiment, recruiter data. If any source is contractually walled off, the pipeline goes thin.
- **Per-campus recruitment history exists in machine-readable form going back 2+ years.** If half the colleges have it in Excel and half in email, the AI content model has nothing real to train on.
- **Outcome data can be reliably verified across multiple sources** — coordinator submissions, student self-reports (via M5 Recruiter Relationship Manager), and ATS webhooks from recruiters who have set up the optional R3 ATS Enrichment integration. Direct recruiter confirmation is not assumed since most recruiters won't onboard onto Sunstone. The verification gate degrades cleanly: 2-of-3 source agreement = verified; only 1 source = tentative (no Score recalibration); conflicts = quarantined.
- **Coordinators (Priya cohort) will adopt the console as a daily surface.** If they run Excel in parallel, the pipeline-feedback loop weakens because intervention status never updates.
- **Leadership treats the multi-campus dashboard as the canonical source.** If the CEO still asks "but what does Excel say?", the system has not actually replaced anything.
- **Counsellor team can absorb the volume the at-risk detection will generate.** If detection flags 200 students/week and counsellors handle 50, the system creates more problems than it solves.
- **The reward platform partnership (referenced from Student PRD) is operational** and reward events can be tracked in F1 without lag.
- **DPDP / consent flows from the Student PRD are in place.** This product layers audit on top — it does not redesign consent capture.

---

## Trade-offs

The deliberate calls we made for the internal layer.

1. **Multiple pipelines per data dimension over one broad pipeline** — picked separate pipelines for engagement, academic performance, happiness, and employability instead of one big "performance" bucket. We get clarity per dimension, ownership per signal, and clean drift detection; we accept more pipeline infra to build and operate.

2. **AI-generated content with HITL as the default workflow** — picked human-in-the-loop review on every piece of AI-generated quest content, story, or calibrating question instead of AI-alone with low-confidence guardrails. We get content quality that can be defended in legal review; we pay HITL latency on every publish and the ongoing cost of reviewers.

3. **Unified internal system with persona-scoped views over independent surfaces** — picked one underlying system serving Coordinator (Priya) and Multi-Campus (Rakesh) views on shared infra instead of two independently built dashboards. We get modularity, lower long-term engineering cost, easier consistency.

4. **Outcome verification gate over fast Score recalibration** — picked requiring multi-source verification (coordinator submissions + student self-reports + ATS webhooks from integrated recruiters) before placement outcomes feed back into the Score, instead of trusting the first source. We get clean recalibration data; we lose a few days of feedback velocity per outcome, and outcomes where only 1 source reports stay tentative until a second source agrees.

5. **Immutable audit log over flexible historical edits** — picked making every internal action immutable for DPDP compliance instead of letting admins fix mistakes by editing history. We get compliance defensibility; we accept that all mistakes require visible correction events, never silent fixes.

6. **Web-primary for all internal users, Android only for Coordinator** — picked desktop-led design for the operating layer instead of building Android for every persona. We get faster development and density-appropriate UX; Rakesh loses phone access (acceptable — he works at his desk).

7. **Engagement pipeline streaming, performance pipelines mostly batch** — picked real-time streaming for engagement (volume-heavy, fraud-relevant) and batch for academic/happiness/employability where source data updates periodically. We get cost-appropriate infra per pipeline; we accept batch-window latency on non-engagement signals.

8. **No celebratory or motivational UI for internal users** — picked dry, operational language over gamified internal-tool UX. Priya doesn't get streaks for handling at-risk students; Rakesh doesn't get badges for closing partnerships. We get a tool serious professionals respect; we lose engagement loops some consumer-style internal tools use.
