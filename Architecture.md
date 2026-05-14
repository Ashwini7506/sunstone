# Architecture — Sunstone Employment Readiness

System architecture for the full Employment Readiness product covering Student, Sunstone-Internal, and Recruiter surfaces. Anchored to the four data pipelines that feed every downstream feature.

---

## 1. System Overview

The product is a four-pipeline data system at its core, with three consumption surfaces stacked on top, plus AI services, audit infrastructure, and external integrations.

```
┌────────────────────────────────────────────────────────────────────────┐
│                       EXTERNAL SOURCES                                 │
│   Partner College LMS · Sunstone Existing Stack · Reward Platform     │
│   Recruiter ATSes (Workday/Greenhouse/Naukri) · Notification          │
│   (WhatsApp Business / FCM / SES) · AI Providers (Anthropic / OpenAI) │
└──────────────┬─────────────────────────────────────────────────────────┘
               │
   ┌───────────▼─────────────────────────────────────────────────┐
   │           INGESTION LAYER (Kafka + connectors)              │
   └───────────┬─────────────────────────────────────────────────┘
               │
   ┌───────────▼─────────────────────────────────────────────────┐
   │                  FOUR DATA PIPELINES                        │
   │   F1 Engagement · F2 Academic · F3 Happiness · F4 Employ.   │
   │   (Each: stream/batch ingest → normalise → store)           │
   └───────────┬─────────────────────────────────────────────────┘
               │
   ┌───────────▼─────────────────────────────────────────────────┐
   │            CORE DATA LAYER (canonical store)                │
   │   Postgres (transactional) + ClickHouse (analytics) +       │
   │   Object Store (portfolio artifacts, resumes, credentials)  │
   │   Vector DB (RAG on student data for P2 Coach)              │
   └───────────┬─────────────────────────────────────────────────┘
               │
   ┌───────────▼─────────────────────────────────────────────────┐
   │                    AI / ML SERVICES                         │
   │  P3 Score Engine · F5 Quest Gen + HITL · P2 Coach (RAG) ·  │
   │  M3 Recruiter Tailor · D3 Alignment · F6 Persona Views     │
   └───────────┬─────────────────────────────────────────────────┘
               │
   ┌───────────▼─────────────────────────────────────────────────┐
   │              APPLICATION / API LAYER (GraphQL)              │
   │   Role-based access · Audit middleware · Rate limiting      │
   └───────────┬─────────────────────────────────────────────────┘
               │
   ┌───────────┴────────────┬───────────────────────┐
   ▼                        ▼                       ▼
┌──────────┐         ┌──────────────┐        ┌──────────────────┐
│ STUDENT  │         │   SUNSTONE   │        │    RECRUITER     │
│ Web+Android        │   INTERNAL   │        │  (public surfaces)│
│ (Next.js +         │   (Next.js   │        │  Credential page  │
│  React Native)     │   admin)     │        │  Lookup Tool      │
│                    │              │        │  ATS Enrichment   │
└──────────┘         └──────────────┘        └──────────────────┘

Cross-cutting:
  · Auth / IAM (SSO via Sunstone existing identity)
  · DPDP Audit Log (immutable, append-only)
  · Drift + Quality Monitoring (F8)
  · Notification dispatcher (multi-channel)
```

---

## 2. The Three Surfaces

### 2.1 Student Surface
**Stack:** Next.js (web, 1440+) + React Native (Android companion for daily tasks).
**Auth:** SSO via Sunstone's existing identity provider.
**Primary screens:** Welcome → Onboarding → Conversational Questionnaire → Processing → Plan Reveal → Dashboard (Milestone-based) → Today's Task → Submission → Portfolio → Resume Builder → Opportunities → Applications → Rewards → Public Credential URL (SU3).
**Real-time channels:** WebSocket for live Score updates, push notifications via FCM, WhatsApp via Business API, email via SES.

### 2.2 Sunstone Internal Surface
**Stack:** Next.js admin (web-primary 1440+).
**Auth:** Sunstone employee SSO + role-based access control (Coordinator / Multi-Campus Lead / Ops / Legal / Reviewer).
**Primary screens (per Sunstone PRD, post-trim):** Coordinator Console (Priya) · Multi-Campus Dashboard (Rakesh) · Outcome Recording · Drift + Quality Alert Console · DPDP + Audit View · Model-Ops Console (F5) · HITL Review Queue.
**Data view:** Reads from all 4 pipelines + outcomes + recruitment data. Persona-scoped views with field-level access control.

### 2.3 Recruiter Surface (public, no mandatory onboarding)
**Stack:** Static Next.js for public credential page; optional Lookup Tool web app.
**Auth:** None for anonymous credential verification; optional signup for saved searches and ATS integration setup.
**Primary surfaces:** Public Credential Page (SU3) · Optional Lookup Tool (R2) · ATS Enrichment Layer (R3, runs inside recruiter ATS) · Outcome Capture webhooks (R4).
**Distribution:** Credential URL travels with student's tailored resume into recruiter's own application channel.

---

## 3. Data Pipelines (the core)

Four pipelines, one per measurable dimension. Each pipeline is independently scaled.

### 3.1 F1 — Engagement Pipeline
- **Volume:** 1M–4M events/week at full scale (20K students × ~50–200 events/active week)
- **Ingest:** Streaming via Kafka. Event sources: Pulse opens, task start/complete/skip, reward events, session frequency, days-since-last-active.
- **Processing:** Stream processor (Flink / Kafka Streams) → idempotent writes to Postgres + ClickHouse rollups (24-hr cohort aggregates).
- **Backpressure:** Bounded queues + auto-throttle on burst (e.g., reward redemption rush).
- **Output:** Normalised per-student engagement record updated near-real-time.

### 3.2 F2 — Academic Performance Pipeline
- **Volume:** Low; daily batch with deltas after grading events.
- **Ingest:** Connectors to partner-college LMSes + Sunstone in-class assessment system. Canonical-ID resolution across systems (manual override queue on conflict).
- **Processing:** Batch ETL (Airflow). Course-level granularity.
- **Output:** Per-student academic record with course-level depth.

### 3.3 F3 — Happiness Index Pipeline
- **Volume:** Mixed (periodic survey batch + in-app sentiment stream + support ticket sentiment).
- **Ingest:** Streaming for in-app feedback events, batch for periodic surveys (NPS-style), counsellor session ratings, drop-off rates.
- **Sentiment scoring:** Separate model pass on raw text (anonymised).
- **Output:** Normalised happiness signals at student-level and campus-aggregate level. Confidence flag attached when survey response rate < 30%.

### 3.4 F4 — Employability Pipeline
- **Inputs:** Score Engine outputs (P3), quest output quality, peer ratings, Karma, placement outcomes (from F7).
- **Processing:** Recomputed nightly across active cohort + real-time on Score-affecting events. Idempotent, deduplicated.
- **Output:** Per-student employability record across the role taxonomy.

All four feed into the **Core Data Layer** that serves every downstream consumer.

---

## 4. AI / ML Services

### 4.1 P3 — Employment Readiness Score Engine
- **Inputs:** M1 Smart Portfolio + S2 role skill weights + standard role taxonomy + verified outcomes from prior cohorts (via F4).
- **Compute:** Per-student × per-role Score (0–100), confidence interval, top 3–5 evidence items, gap list, signed credential object.
- **Cadence:** Nightly batch + real-time recompute on portfolio-changing events.
- **Versioning:** Formula versioned with full rollback. Promotion gated on predictive validity (≥0.6 correlation), factuality (100% evidence match), bias (no demographic skew), confidence calibration, drift, latency (<30s real-time, <2hr batch).

### 4.2 F5 — Quest Generation Model + HITL Workflow
- **Provider:** Claude / GPT-class LLM with custom Sunstone fine-tuning on quest content patterns.
- **Pipeline:** LLM generates → automated factuality + bias eval → HITL human review queue (Vinod and team) → approved content publishes.
- **HITL gate:** Default workflow, not exception. New generation pauses if queue exceeds 48-hr SLA threshold.
- **Eval gates:** Hallucination <2%, factuality ≥95% on golden set, bias parity per demographic, reviewer agreement ≥90%.

### 4.3 P2 — Conversational Career Coach
- **Pattern:** RAG over the student's own data (portfolio, quest state, Score, peer benchmark).
- **Constraint:** Cannot fabricate beyond student's profile. Confidence-gated outputs. Out-of-scope queries (personal life advice, medical) routed to Counsellor Connect (SU1) where appropriate.
- **Stack:** Vector embeddings stored in vector DB (pgvector or Pinecone); LLM API for generation; output filtered against the student's actual record.

### 4.4 M3 — Real-Time Recruiter Tailor
- **Inputs:** S1 recruiter history + recruiter arrival schedule + student's M1 + P3 Score for target role.
- **Trigger:** 7–14 days before recruiter's campus visit.
- **Output:** Pulse prompt with gap list, updated M2 Dynamic Resume tuned to specific recruiter.

### 4.5 D3 — Alignment Output Engine
- **Inputs:** D2 fit signals, M1 Smart Portfolio, S2 role skill weights.
- **Output:** Per-role alignment %, gap list, alternative branch suggestions (always 2+ paths).
- **Eval:** Accuracy within ±5% of expert evaluator, hallucination <1%, fairness checks.

---

## 5. Core Data Layer

Four storage backends, each chosen for its workload.

### 5.1 Postgres (transactional, OLTP)
- Student accounts, portfolio entries, quest state, applications, outcomes, consent state, formula versions
- Strong consistency, ACID, row-level security policies for DPDP

### 5.2 ClickHouse (analytical, OLAP)
- All pipeline rollups, cohort aggregates, persona-view feeds
- Sub-second query on 100M+ event rows
- Multi-campus dashboard reads land here

### 5.3 Object Store (S3 / GCS)
- Portfolio artifacts (Excel files, project deliverables, certificates)
- Resume PDFs and ATS-text versions
- Signed credential pages (immutable, content-addressed)
- Audit log archives (immutable cold storage)

### 5.4 Vector DB (pgvector or Pinecone)
- RAG embeddings for P2 Career Coach
- Per-student embeddings of portfolio narratives
- Search over Story Library and alumni journeys

### 5.5 Audit Log (immutable, append-only)
- Every PII access, formula change, consent state change, erasure request
- Storage: AWS QLDB or chained-hash log in object store with tamper-evidence
- Read-only from any application surface, including admin

---

## 6. External Integrations

| Integration | Direction | Purpose | Volume |
|---|---|---|---|
| Partner College LMS | Inbound | F2 Academic Pipeline source | Daily batch + delta |
| Sunstone Existing Stack | Inbound | Student identity, placement history, current LMS | Continuous |
| Reward Platform (Xoxoday Plum, etc.) | Bi-directional | Q6 Real Rewards catalogue + redemption | API-call per redeem |
| WhatsApp Business API | Outbound | Pulse delivery, application nudges, intervention nudges | 100K+/week |
| FCM Push | Outbound | Daily Pulse, task reminders | 100K+/week |
| Email (SES) | Outbound | Pulse, application updates, weekly summaries | High |
| AI Providers (Anthropic / OpenAI) | Outbound | P3, P2, F5, M3, D3 inference | High token volume |
| Recruiter ATSes (Workday / Greenhouse / Naukri / Lever / Zoho) | Bi-directional | R3 enrichment + R4 outcome webhook | Per-application |
| LinkedIn (optional) | Outbound | SU3 credential badge | Per-credential |

---

## 7. Auth + Role-Based Access Control

### 7.1 Identity providers
- **Students:** SSO via Sunstone's existing student identity (already deployed across 50+ campuses)
- **Sunstone employees:** Sunstone employee SSO (Google Workspace / Okta)
- **Recruiters:** Anonymous credential verification; optional Sunstone Recruiter account for Lookup Tool and ATS Enrichment setup

### 7.2 Roles
- Student (self only)
- Coordinator (one campus, all student PII)
- Multi-Campus Lead (50+ campuses, aggregated + drill-down)
- Data Analyst (anonymised + aggregate; PII gated)
- DPO / Legal (PII access for compliance; logged)
- Reviewer (HITL queue access only; no student PII)
- Recruiter (anonymous → credential verification; signed-up → Lookup + ATS Enrichment)

### 7.3 Field-level access control
Each Postgres row has a sensitivity tag (`public`, `student_self`, `coordinator_scoped`, `pii`, `audited_pii`). Application layer enforces visibility based on (role × tag). Every audited access fires an event into the immutable audit log.

---

## 8. DPDP Compliance + Audit

### 8.1 Consent capture
- Student-facing privacy notice at onboarding (before questionnaire)
- Granular consent toggles in Settings → Privacy & Data
- Recruiter visibility, credential publicness, ATS enrichment, LinkedIn badge — each individually toggleable

### 8.2 Right to erasure
- Single API: `POST /erasure/{student_id}` (triggered from Settings)
- Cascades through:
  - All four pipelines (records removed or anonymised)
  - AI training-data exclusion lists
  - Audit log (entry marked "erasure-pending", original logs remain immutable for legal reasons, but personally-identifying joins are broken)
  - Object store artifacts (deleted)
- Completion logged, certificate emailed to student

### 8.3 Audit log
- Immutable, append-only, tamper-evident
- Every PII access, every formula change, every consent state change, every erasure request
- Searchable from DPDP + Audit View (Sunstone Internal)
- Quarterly compliance report auto-generated for DPO

### 8.4 Encryption
- AES-256 at rest
- TLS 1.3 in transit
- Per-tenant keys (Sunstone account-level key derivation)

---

## 9. Tech Stack (recommended)

| Layer | Choice | Why |
|---|---|---|
| Web frontend | Next.js (React) | Server-side rendering, fast cold start, mature ecosystem |
| Android | React Native | Code share with web for shared components |
| API | GraphQL (Apollo) | Persona-scoped views need flexible field selection |
| Real-time | WebSockets via GraphQL subscriptions | Score updates, dashboard refreshes |
| Backend services | Node.js (TypeScript) or Go | Sunstone team velocity vs latency-critical pipelines |
| Data ingest | Kafka + Flink (or Kafka Streams) | Stream processing for F1; batch via Airflow for F2/F4 |
| OLTP | Postgres 16 | Strong consistency, row-level security, mature |
| OLAP | ClickHouse | Sub-second on 100M+ rows for dashboard queries |
| Object store | S3 / GCS | Portfolio artifacts, resumes, credentials |
| Vector DB | pgvector (initially) → Pinecone (at scale) | RAG for P2 Coach |
| AI inference | Anthropic API (primary) + OpenAI fallback | Multi-provider for redundancy |
| Auth | Existing Sunstone IdP | Single sign-on with existing student/employee accounts |
| Monitoring | Datadog / Grafana | Drift dashboards (F8), pipeline health, MTTR |
| Audit log | AWS QLDB or hash-chained S3 | Tamper-evident, append-only |
| CDN | CloudFront / Cloudflare | Public credential pages, static assets |
| Notifications | WhatsApp Business API + FCM + SES | Multi-channel, fail-over per channel |

---

## 10. Deployment + Scaling

### 10.1 Multi-tenant model
- Single product instance serving all 50+ partner colleges
- Tenant boundary: campus_id on every row, enforced at row-level security policy in Postgres
- Recruiters: separate tenancy bucket (read-only, scoped to credential verifications)

### 10.2 Environments
- Dev → Staging → Production
- Pilot campus = first production deployment (one campus only, full feature set)
- Phased rollout to remaining 50+ campuses post-V1 stability

### 10.3 Scaling targets
| Metric | V1 target | Full scale |
|---|---|---|
| Concurrent students | 5K | 20K+ |
| Pipeline events/sec | 200 sustained, 2K burst | 800 sustained, 8K burst |
| API requests/sec | 500 | 2K |
| AI inference calls/sec | 50 | 200 |
| Database storage | 500 GB | 5 TB+ |
| Object storage | 2 TB | 20 TB+ |

### 10.4 Failure handling
- **Pipeline backpressure:** Bounded queues, auto-throttle, no event loss
- **AI provider failure:** Multi-provider fallback (Anthropic ↔ OpenAI); request retry with exponential backoff
- **Score recompute failure:** Idempotent, last-write-wins; failed jobs auto-retry in next nightly cycle
- **Database failover:** Postgres streaming replication, hot standby
- **CDN cache for credential pages:** 5-minute TTL; revocations clear in <60s

---

## 11. Cross-Cutting Concerns

### 11.1 Drift + Quality Monitoring (F8)
- KS-test on pipeline output distributions cohort-over-cohort
- Calibration checks on Score predictions vs actual outcomes
- Hallucination rate monitoring on F5 model
- Reward fraud signal monitoring on F1 events
- Per-alert runbook linked in the Drift Console

### 11.2 Notification dispatcher
- Single internal API: `POST /notify/{user_id} {channel_priority, payload}`
- Channel priority: push → WhatsApp → email; first successful delivery wins
- Per-user notification preferences honored

### 11.3 Feature flags
- Per-campus feature flags (pilot campus gets new features first)
- Per-cohort flags (Sem 6 cohort gets one experience, Sem 7 another)

### 11.4 Cost controls
- AI inference budget per student (~₹X per month at full scale; alerting if exceeded)
- Token-tracking per AI call; aggressive caching of P3 Score recomputes; batch inference where possible
- Object storage lifecycle policies (hot → warm → cold for old portfolio artifacts)

---

## 12. Build Sequencing (high-level)

| Phase | Duration | What ships |
|---|---|---|
| Phase 0 — Foundation | 6–8 weeks | Auth, Postgres schema, basic ingest, Kafka, observability |
| Phase 1 — Pipelines | 10–12 weeks | F1, F2, F4 + Smart Portfolio (M1) + basic Score (P3) |
| Phase 2 — Student wedge | 12–16 weeks | Quest engine (Q1–Q6) + Pulse (P1) + Resume Builder (M2) + Dashboard + Credential (SU3) |
| Phase 3 — Sunstone Internal | 8–10 weeks | Coordinator + Multi-Campus views (F6) + Outcome Recording (F7) + Drift Console (F8) + DPDP View (F9) |
| Phase 4 — AI Content + HITL | 10–12 weeks | F5 Quest Generation + HITL Queue + Model-Ops Console |
| Phase 5 — Recruiter side | 6–8 weeks | Public Credential page + optional Lookup Tool + ATS Enrichment (Workday first) |
| Phase 6 — Hardening + rollout | 8–10 weeks | Pilot campus → 5 campuses → 50+ campuses |

Total V1: ~12–14 months. Pilot campus live by ~month 8.

---

## 13. Open Questions / Decisions Deferred

- Build AI in-house (own model + fine-tune) vs Anthropic/OpenAI API at scale — cost vs control tradeoff
- ClickHouse vs Snowflake for analytical workload — operational complexity vs per-query cost
- Kafka vs Pulsar for ingest — team familiarity vs feature set
- React Native vs Flutter for Android — JS sharing vs performance
- LinkedIn integration (V1.x deferred) — partnership status TBD

These get resolved during Phase 0 architecture review.
