# Plan — Sunstone Employment Readiness

Execution plan for the V1 build. ~14 months end-to-end. Pilot campus live by month 8, scaled to 50+ campuses by month 14.

---

## 1. Phasing Overview

Dev is compressed (1 quarter of parallel build with 22-person team). The long tail is **eval, pilot, and rollout** — these cannot be compressed because they need real student data, real placement outcomes, and real recruiter feedback to validate.

| Phase | Duration | Calendar (start May 2026) | What happens |
|---|---|---|---|
| **Phase 0** — Foundation setup | 4 weeks | May 2026 | Architecture lock, identity, schemas, observability, cloud, hiring closes |
| **Phase 1** — Parallel build (all squads) | 12 weeks (1 quarter) | Jun 2026 – Aug 2026 | Pipelines + Student + Internal + AI + Recruiter — all built in parallel across squads |
| **Phase 2** — Internal QA + alpha | 4 weeks | Sep 2026 | Load test, security audit, DPDP review, internal dogfooding |
| **Phase 3** — Pilot campus go-live | 12 weeks (1 quarter) | Oct 2026 – Dec 2026 | One campus (Greater Noida) live with 400 students. Score predictive validity validation against real outcomes starts. |
| **Phase 4** — Pilot validation | 8 weeks | Jan 2027 – Feb 2027 | Pilot runs another 2 months — Score recalibrates on real placement data; bugs caught; coordinator-NPS tracked |
| **Phase 5** — Phased rollout 5 → 25 campuses | 12 weeks (1 quarter) | Mar 2027 – May 2027 | Tier-1 mix first (5 campuses), then 25 campuses. Monitor pipeline scale + cost. |
| **Phase 6** — Full rollout to 50+ | 8 weeks | Jun 2027 – Jul 2027 | All partner campuses. V1 declared complete. |

**Total calendar: ~14 months end-to-end. Engineering build itself: 12 weeks (1 quarter). The rest is validation + rollout.**

Why the long tail:
- **Pilot** needs a full placement cycle to validate Score predictive validity (Phase 3 + 4 = 5 months)
- **Phased rollout** is required for safety — pipeline scale + cost + DPDP audit need to clear at each scale step
- **Real outcome data** for AI eval recalibration takes a placement season to accumulate

Engineering parallelism in Phase 1 — 5 squads run concurrently:
- Squad A: Data pipelines (F1–F4) + Score engine (P3)
- Squad B: Student wedge (onboarding → dashboard → quest engine → resume → credential)
- Squad C: Sunstone Internal (Coordinator + Multi-Campus + Outcome + Drift + DPDP)
- Squad D: AI content (F5) + HITL Review Queue + Model-Ops
- Squad E: Recruiter side (Public Credential + Lookup + Workday ATS Enrichment)

---

## 2. Team Composition

### 2.1 V1 build team — ~22 people peak

| Role | Headcount | Phase concentration |
|---|---|---|
| Engineering Manager | 1 | All phases |
| Product Manager (lead) | 1 | All phases |
| Product Manager (Sunstone-side) | 1 | Phase 3+ |
| Tech Lead (backend) | 1 | All phases |
| Tech Lead (frontend) | 1 | All phases |
| Backend engineers (Node/Go) | 5 | Heavy P1, P2, P3 |
| Frontend engineers (Next.js + React Native) | 4 | Heavy P2, P3, P5 |
| Data engineer (Kafka/Flink/Airflow) | 2 | P1 heavy, then maintenance |
| ML / AI engineer | 2 | P1 (P3 Score), P4 (F5 Gen), P5 (M3 Tailor) |
| Designer | 2 | P2 + P3 heavy |
| QA engineer | 2 | Ramp from P2 |
| DevOps / SRE | 1 | P0 heavy, then ongoing |
| Data Analyst (in-house, not separate persona) | 1 | P1+ to validate Score |
| Content reviewer team (HITL) | 4 contract → in-house | From P4 |
| Legal / DPO consultant | 0.5 FTE | Ongoing |

### 2.2 Hiring needs

| Profile | Count | Timing | Notes |
|---|---|---|---|
| Senior ML engineer (Score calibration) | 1 | Before Phase 1 | Critical for P3 |
| Data engineer (streaming) | 1 | Before Phase 1 | Critical for F1 |
| Senior React Native engineer | 1 | Before Phase 2 | Android companion |
| HITL content reviewer team | 4 | Before Phase 4 | Contract via Sunstone academic team |
| QA lead | 1 | Before Phase 2 | Heavy ramp on student-facing surfaces |

---

## 3. Phase-by-Phase Detail

### Phase 0 — Foundation Setup (W1–W4)

| Week | Deliverable |
|---|---|
| W1 | Architecture sign-off (tech lead + EM + DPO). Cloud account + IAM. Hiring closes for senior ML lead + Data eng lead. |
| W2 | Sunstone SSO integration end-to-end. Postgres schemas + row-level security designed. Pilot campus MoU signed. |
| W3 | Kafka cluster + schema registry. CI/CD pipelines (dev → staging → prod). Observability stack (Datadog + Sentry + OTel) live. |
| W4 | Audit log (QLDB) operational. Role-based access (GraphQL field-level) functional. Sunstone existing data export started. Reward platform LOI signed. |

**Exit gates:**
- [ ] Architecture document signed by tech lead + DPO
- [ ] Sunstone SSO loads a placeholder student dashboard
- [ ] All hires in seat or starting within 2 weeks
- [ ] Pilot campus MoU + reward platform LOI signed

---

### Phase 1 — Parallel Build, 12 weeks (W5–W16) · 5 squads in parallel

5 squads run independently after Phase 0. Each squad owns a vertical slice and ships incrementally to staging weekly.

#### Squad A — Data Pipelines + Score Engine (4 engineers)

| Weeks | Deliverable |
|---|---|
| W5–W7 | F1 Engagement (Kafka → Flink → ClickHouse). F2 Academic (Airflow + LMS connectors). |
| W8–W10 | F4 Employability + P3 Score Engine v1. M1 Smart Portfolio data layer. |
| W11–W13 | Score eval infrastructure (golden set from historical cohort + predictive validity + bias + drift). |
| W14–W16 | F3 Happiness Pipeline (sentiment model). Pipeline scale tests. |

#### Squad B — Student Wedge (5 engineers + 1 designer)

| Weeks | Deliverable |
|---|---|
| W5–W7 | Welcome + SSO confirm + Privacy + Q1–Q16 questionnaire + voice input. |
| W8–W9 | Processing + Plan Reveal + Milestone 1 Dashboard. |
| W10–W11 | Today's Task + Submission + Smart Portfolio surface + Dynamic Resume Builder. |
| W12–W13 | Foundation Quest content (18 tasks). Quest variance logic (Q5). |
| W14–W15 | Real Rewards (Q6 + Xoxoday). Counsellor Nudge (SU1). Public Credential (SU3). |
| W16 | M3 + M4 + M5 + SU2 + integration testing. |

#### Squad C — Sunstone Internal (3 engineers + 1 designer)

| Weeks | Deliverable |
|---|---|
| W5–W8 | Coordinator Console (Priya) — at-risk list, intervention tracker, counsellor referral. |
| W9–W12 | Multi-Campus Dashboard (Rakesh) — 50+ campus tiles with 4-pipeline scorecards, drill-down. |
| W13–W14 | Outcome Recording Workflow (F7) — multi-source verification. |
| W15–W16 | Drift + Quality Alert Console (F8) + DPDP + Audit View (F9). |

#### Squad D — AI Content + HITL (2 ML engineers + 1 backend)

| Weeks | Deliverable |
|---|---|
| W5–W8 | F5 Quest Generation Model — initial fine-tune. Eval framework (factuality, hallucination, bias, reviewer-agreement). |
| W9–W11 | HITL Review Queue + reviewer assignment + SLA enforcement + auto-pause. |
| W12–W13 | Model-Ops Console (eval dashboards, version control, rollback). |
| W14–W16 | P2 Conversational Coach (RAG) + D3 Alignment Engine + M3 Recruiter Tailor productionized. |

#### Squad E — Recruiter Side (2 engineers)

| Weeks | Deliverable |
|---|---|
| W5–W8 | Public Credential Page (CDN-cached, signed, anti-tamper, real-time consent). |
| W9–W11 | Recruiter Lookup Tool (anonymous + signed-up modes). |
| W12–W14 | Workday ATS Enrichment — push Score + evidence into recruiter ATS, webhook for outcomes. |
| W15–W16 | Score-fairness audit pipeline (internal). Integration tests with Workday sandbox. |

**Phase 1 exit gates:**
- [ ] All 4 pipelines ingesting in staging
- [ ] P3 Score predictive validity ≥ 0.55 on retrospective cohort (target 0.6 by pilot)
- [ ] Student wedge end-to-end test: onboarding → task → portfolio → credential
- [ ] Sunstone Internal: coordinator triage flow works on 50 mock students
- [ ] F5 generates 100 quest items, 95%+ auto-eval pass, 90%+ HITL approved
- [ ] Public credential signs and verifies; Workday sandbox enrichment works
- [ ] No DPDP audit gap

---

### Phase 2 — Internal QA + Alpha (W17–W20)

| Week | Deliverable |
|---|---|
| W17 | Load testing at 2× pilot scale (800 concurrent students). Performance regression baseline. |
| W18 | Security audit (Snyk + third-party pen test). Remediation list. |
| W19 | DPDP external review by Sunstone legal + external counsel. Audit log validation. |
| W20 | Internal dogfooding — Sunstone team uses staging instance for 1 week. Bug bash. |

**Exit gates:**
- [ ] Load test passes (p95 within SLA at 2× pilot scale)
- [ ] Pen test high/critical findings remediated
- [ ] DPDP external review passed
- [ ] Internal dogfood NPS ≥ 7/10

---

### Phase 3 — Pilot Campus Go-Live (W21–W32, 12 weeks)

| Weeks | Deliverable |
|---|---|
| W21–W22 | Pilot campus (Greater Noida) — data migration, coordinator training, student soft-launch (100 students). |
| W23–W24 | Full pilot cohort onboarded (400 students). Daily monitoring. |
| W25–W28 | Pilot runs 4 weeks. Score recalibration on real engagement data. Bug-fix cycles. |
| W29–W32 | First placement applications hit M5. Outcome data starts feeding F4. |

**Exit gates:**
- [ ] No SEV-1 incidents during first 6 weeks
- [ ] Student onboarding completion ≥ 70%
- [ ] Coordinator NPS ≥ 7/10
- [ ] AI inference cost on track

---

### Phase 4 — Pilot Validation (W33–W40, 8 weeks)

| Weeks | Deliverable |
|---|---|
| W33–W36 | First real placements happen. Outcome verification gate exercised at scale. Score recalibration. |
| W37–W40 | Score predictive validity validated against real outcomes. Recruiter feedback on credentials. |

**Exit gates:**
- [ ] Score predictive validity ≥ 0.6 vs real placement outcomes
- [ ] Placement rate trend visible (pilot vs prior-year cohort)
- [ ] Recruiter credential views > 10K
- [ ] Cost-per-placement showing downward trend

---

### Phase 5 — Phased Rollout 5 → 25 Campuses (W41–W52, 12 weeks)

| Weeks | Deliverable |
|---|---|
| W41–W44 | Rollout to 5 campuses (Tier-1 mix). Pipeline scale validated. |
| W45–W48 | Rollout to 15 more (25 total). |
| W49–W52 | Monitor scale. AI inference cost validation. DPDP audit at scale. |

**Exit gates:**
- [ ] All 25 campuses ingesting + serving without SEV-1
- [ ] AI inference cost within ₹X/student/month target
- [ ] DPDP audit clean at 25-campus scale

---

### Phase 6 — Full Rollout to 50+ (W53–W60, 8 weeks)

| Weeks | Deliverable |
|---|---|
| W53–W56 | Remaining 25+ campuses onboarded. |
| W57–W60 | Stabilization. V1 declared complete. |

**Exit gates:**
- [ ] All 50+ campuses live
- [ ] Cohort-wide placement rate trend matches V1 target (+5pp baseline → trend toward 75%)
- [ ] Public credential verifications ≥ 50K/month

---

## 4. Budget Estimate

### 4.1 People cost (14 months V1)

| Role | FTE-months | Rate (₹/month) | Total |
|---|---|---|---|
| EM, PMs, Tech Leads (4) | 4 × 14 = 56 | ₹4 L | ₹2.24 Cr |
| Senior engineers (8) | 8 × 12 = 96 | ₹2.5 L | ₹2.40 Cr |
| Mid-level engineers (8) | 8 × 12 = 96 | ₹1.5 L | ₹1.44 Cr |
| Designers (2) | 2 × 14 = 28 | ₹2 L | ₹0.56 Cr |
| QA (2) | 2 × 12 = 24 | ₹1.5 L | ₹0.36 Cr |
| DevOps / SRE (1) | 14 | ₹2.5 L | ₹0.35 Cr |
| ML engineers (2) | 2 × 14 = 28 | ₹3 L | ₹0.84 Cr |
| HITL reviewers (4, contract) | 4 × 10 = 40 | ₹0.6 L | ₹0.24 Cr |
| Legal / DPO (0.5 FTE) | 14 × 0.5 = 7 | ₹4 L | ₹0.28 Cr |
| **Total people** | | | **~₹8.7 Cr** |

### 4.2 Infrastructure + vendors (14 months V1)

| Item | Estimate |
|---|---|
| AWS (compute + storage + network) | ₹50 L |
| AI inference (Anthropic + OpenAI) at V1 scale | ₹1.2 Cr |
| Datadog + Sentry observability | ₹15 L |
| WhatsApp Business API (Gupshup/Twilio) | ₹10 L |
| FCM + SES | ₹3 L |
| Reward platform (Xoxoday inventory + fees) | ₹40 L |
| Third-party security audit | ₹15 L |
| Misc SaaS (LaunchDarkly, etc.) | ₹10 L |
| **Total infra + vendors** | **~₹2.6 Cr** |

### 4.3 Total V1 estimate

| | |
|---|---|
| People | ₹8.7 Cr |
| Infra + vendors | ₹2.6 Cr |
| Contingency (15%) | ₹1.7 Cr |
| **Grand total** | **~₹13 Cr** |

Payback math (per BRD): incremental tuition revenue at full scale ~₹80–100 Cr/year + ₹10 Cr/year operational savings. **Payback in <6 months at full scale.**

---

## 5. Risk Register

| ID | Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|---|
| R1 | Score predictive validity fails to hit 0.6 | Medium | Critical | Build eval infra before formula iteration. Use prior cohort for retrospective validation. Have fallback to ensemble-based Score if formula fails. | ML Lead |
| R2 | HITL reviewer queue chronically backs up, blocking new content | Medium | High | Auto-pause logic + tier-based content generation. Hire 2 extra reviewers if SLA breach > 14 days. | Content Lead |
| R3 | Per-college recruitment data is thin for newer partner campuses | High | High | Fallback to tier-matched peer tree. Coordinator manual data entry for V1 pilots. | Data Lead |
| R4 | Reward platform partnership delayed or limited inventory | Medium | High | Pre-sign Xoxoday LOI in Phase 0. Fallback: Amazon/Flipkart direct gift cards. | PM Lead |
| R5 | Counsellor team capacity overwhelmed by nudges | High | Medium | Throttle nudges based on counsellor calendar. Async peer-mentor fallback. | Sunstone Placement Team |
| R6 | LMS integration per-college takes longer than planned | High | Medium | Standardize on 3 LMS connector types V1. Manual upload fallback for non-standard LMSes. | Data Eng Lead |
| R7 | AI inference cost spirals beyond ₹1.2 Cr/year | Medium | Medium | Aggressive caching of P3 recomputes. Batch inference for non-real-time. Fine-tune smaller model for P2 / D3. | ML Lead |
| R8 | Workday ATS integration partnership stalls | High | Medium | Build manual upload fallback. Launch with credential URL value alone (recruiter clicks → public verification). | Partnerships Lead |
| R9 | DPDP enforcement action mid-build | Low | Critical | Legal review every phase. Audit log live from Phase 0. Quarterly DPO sign-off. | DPO + Legal |
| R10 | Student adoption below 60% in pilot | Medium | Critical | Tight loop with pilot campus coordinator. Real rewards calibrated. Weekly check-in for first 8 weeks. | PM Lead |
| R11 | Score gets gamed (students figure out heavy-weighted inputs) | Medium | High | Post-pilot anti-gaming audit. Weights opacity + multi-input weighting + outcome-feedback recalibration. | ML Lead |
| R12 | Recruiter credential is publicly criticized as "marketing fluff" | Low | Critical | Publish methodology paper. Open-source the Score formula (within DPDP limits). Recruiter case studies pre-launch. | PM Lead |
| R13 | Pilot campus pulls out of partnership | Low | High | Co-design with pilot campus. Equity / shared-success terms. Multiple campus options pre-vetted. | Sunstone Partnerships |
| R14 | Inference provider outage (Anthropic + OpenAI both down) | Low | High | Multi-provider fallback. Local on-device LLM for offline P2 fallback. | DevOps + ML |
| R15 | Hiring slips on senior ML / data engineers | High | High | Start search in Month 1. Use 1 contract ML/DE in parallel. Internal Sunstone team members reskill. | EM |

---

## 6. Go / No-Go Gates per Phase

### Phase 0 → Phase 1
- [ ] Architecture signed off by tech lead, EM, DPO
- [ ] Sunstone SSO integration working
- [ ] Audit log infrastructure operational
- [ ] Cloud account + observability live
- [ ] Hiring on track (ML lead + Data lead in seat or pipeline)

### Phase 1 → Phase 2 / 3 build-up
- [ ] All 4 pipelines ingesting in staging
- [ ] P3 Score computes correctly for retrospective historical data
- [ ] Bias parity test passes
- [ ] No DPDP audit gap

### Phase 4 → Production AI deploy
- [ ] F5 eval gates all green (hallucination <2%, factuality ≥95%, bias parity, reviewer agreement ≥90%)
- [ ] HITL queue infrastructure live, reviewers trained
- [ ] Model-Ops Console functional
- [ ] DPO sign-off on AI content publishing

### Phase 6 — Pilot Campus Go-Live
- [ ] All Phase 0–5 exit gates green
- [ ] Load test passed at 2× expected pilot scale (800 concurrent students)
- [ ] Security audit + remediation complete
- [ ] Pilot campus coordinator trained
- [ ] Real rewards inventory live with Xoxoday
- [ ] DPDP audit passes external review

### Pilot Campus → Wider Rollout
- [ ] Pilot runs 6 weeks with no SEV-1 incidents
- [ ] Placement coordinator NPS ≥ 7/10
- [ ] Student NPS ≥ 5/10 (cold-start expected to be modest)
- [ ] Score predictive validity ≥ 0.55 (real-time validation against pilot outcomes)
- [ ] AI inference cost on track

---

## 7. Success Metrics

### 7.1 Per phase

| Phase | Primary metric |
|---|---|
| Phase 0 | All infrastructure live; team hired |
| Phase 1 | P3 Score predictive validity ≥ 0.5 on historical cohort |
| Phase 2 | Student onboarding completion ≥ 70% on test cohort |
| Phase 3 | Coordinator can triage at-risk list in <30 min per week (vs 8hr/week today) |
| Phase 4 | F5 hallucination rate <2%; HITL reviewer agreement ≥90% |
| Phase 5 | Public credential signed + verified at 99.9%+ uptime |
| Phase 6 | Pilot campus placement rate trend visible by Month 4 of pilot |

### 7.2 V1 success criteria (12 months post-launch at scale)

| Metric | Baseline | V1 target |
|---|---|---|
| Placement rate (pan-india) | 68% | 73% (+5pp) |
| Avg salary at placement | ₹4.8L | ₹5.4L (+12%) |
| Coordinator hours/week per campus | 40+ | <25 |
| Recruiter inbound interest | Baseline | +20% |
| At-risk detection lead time | 4 weeks | <1 week |
| Score predictive validity | n/a | ≥ 0.6 |
| Public credential verifications | n/a | 50K+/month |

---

## 8. Communication + Governance

### 8.1 Cadence

| Forum | Frequency | Participants |
|---|---|---|
| Daily standup (per squad) | Daily | Squad |
| Phase review | Weekly | EM + Tech Leads + PMs |
| Cross-team sync | Bi-weekly | All teams |
| Leadership review | Monthly | Sunstone CEO + Head of Placements + EM |
| Pilot campus check-in | Weekly (during pilot) | Pilot coordinator + PM + Sunstone Placement Lead |
| Risk + go/no-go review | Per phase boundary | Full team + DPO |
| Board update | Quarterly | Sunstone board |

### 8.2 Decision authority

| Decision | Authority |
|---|---|
| Tech stack choice | Tech Lead + EM |
| Score formula promotion | ML Lead + DPO sign-off |
| New PRD feature | PM Lead + EM + CEO sign-off |
| Phase go/no-go | EM + CEO |
| Pilot campus go-live | CEO + DPO + Pilot Coordinator |
| Wider rollout | CEO + Board acknowledgement |

### 8.3 Documentation

- All architecture / requirements / plan docs in GitHub repo (this folder)
- Sprint planning + tickets in Linear (or Jira)
- Design files in Figma (linked from Stitch project)
- API docs auto-generated from GraphQL schema
- Runbooks for every alert in Notion (linked from Drift Console)

---

## 9. Critical Path

Items that, if delayed, slip the entire V1.

1. **Sunstone SSO integration** (Phase 0) — without it, nothing works
2. **F1 + F2 + F4 pipelines** (Phase 1) — everything else depends on data flow
3. **P3 Score Engine v1** (Phase 1) — the load-bearing signal
4. **Reward platform partnership signed** (Phase 0–1) — Q6 cannot launch without inventory
5. **Pilot campus partnership confirmed** (Phase 0) — without a pilot, Phase 6 has nowhere to go
6. **HITL reviewer team hired + trained** (Phase 3–4) — F5 cannot publish without HITL

These get weekly status check; any slip surfaces immediately at EM forum.

---

## 10. Post-V1 Roadmap (preview)

### V1.x (months 14–18 post-V1 launch)
- LinkedIn integration for Sunstone Verified Credential
- Greenhouse + Naukri + Lever ATS Enrichment integrations
- Compare-mode (3-5 campuses side-by-side) in Multi-Campus dashboard
- Multi-language UI (Hindi + 4 regional)
- Quest tree for branches with sparse data (V1 falls back to peer tree)

### V2 (months 18+ post-V1)
- Career-pivot quests (mid-life switch, advanced students)
- Industry-specific quest packs (PSU exams, gov jobs, MS abroad prep)
- Alumni mentor matching layer
- Cohort comparison + alumni network visualization

---

## 11. Dependencies on Sunstone (existing infrastructure)

| Dependency | Owner | Timeline impact |
|---|---|---|
| Student SSO integration spec | Sunstone IT | Must be available Phase 0 |
| LMS data sharing agreement per college | Sunstone Partnerships | Per college; rolling |
| Counsellor team capacity confirmation | Sunstone Placement | Phase 2 |
| Pilot campus selection + MoU | Sunstone Leadership | Phase 0 |
| Existing placement data export | Sunstone Data Team | Phase 1 (for retrospective Score validation) |
| Brand + UI guidelines | Sunstone Marketing | Phase 0 |
| DPDP compliance review of student consent flows | Sunstone Legal | Phase 0 + ongoing |

---

## 12. Open Plan Decisions

| Decision | Options | When to decide |
|---|---|---|
| Pilot campus selection | Greater Noida vs Indore vs Pune | Phase 0 |
| Onsite vs remote team | Full remote, full Bangalore office, hybrid | Phase 0 |
| Build vs buy on RAG | LangChain vs build minimal in-house | Phase 4 |
| Single ATS V1 vs two | Workday only vs Workday + Greenhouse | Phase 5 |
| HITL team: contract vs in-house | Contract via Sunstone academic team vs in-house hires | Phase 3 |
