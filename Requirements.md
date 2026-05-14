# Requirements — Sunstone Employment Readiness

Formal functional + non-functional requirements with technology choices per component. Engineering build reference.

---

## 1. Functional Requirements

### 1.1 Student Surface

| FR-ID | Requirement | Acceptance |
|---|---|---|
| FR-S1 | System SHALL authenticate students via Sunstone's existing SSO without separate account creation | Single click sign-in from Sunstone portal; no separate password |
| FR-S2 | System SHALL run a conversational onboarding (Q1–Q16) before granting access to the dashboard | Cannot reach dashboard until questionnaire submitted OR explicitly "save & come back" |
| FR-S3 | System SHALL compute initial Employment Readiness Score within 15 seconds of questionnaire submission | Processing screen ≤ 15s; Score visible on Plan Reveal |
| FR-S4 | System SHALL serve a per-job-role Score (P3) that updates within 30 seconds of any Score-affecting event | Real-time recompute trigger fires; updated Score visible on next dashboard load |
| FR-S5 | System SHALL render Pulse/Dashboard in one viewport (no scroll) on Android | Element heights validated against 393x852 minimum |
| FR-S6 | System SHALL auto-populate Smart Portfolio from questionnaire + quest completion events | Each questionnaire answer + quest output becomes a portfolio entry with role tags, skill tags, timestamp |
| FR-S7 | System SHALL generate Dynamic Resume per target role from Smart Portfolio | Resume per-role downloadable as PDF + ATS-text; every line traces back to a portfolio entry |
| FR-S8 | System SHALL surface a public Sunstone Verified Credential URL (SU3) per student × role | URL format `sunstone.in/{student-id}/{credential-id}`; anti-tamper signed; consent-gated |
| FR-S9 | System SHALL surface continuous job matches (M4) ranked by Score, year-appropriate | Y1–2: experiential; Y3: paid intern; Y4: FT. Apply CTA opens recruiter's native channel |
| FR-S10 | System SHALL track every application (M5) with SLA timers, auto-close ghosting on Day 14 | Day 5 + Day 10 nudges; Day 14 auto-close → outcome recorded as "rejected" |
| FR-S11 | System SHALL allow side-quest promotion with brutal-honesty reality check modal | Modal shows: college recruiter history, projected outcome vs main quest, 2 equal-weight CTAs |
| FR-S12 | System SHALL surface counsellor connect nudge when triggers met (7+ days skipped OR Score drop ≥10) | Nudge persists 24hr; dismissible; re-trigger after 7 days |
| FR-S13 | System SHALL credit real cash-equivalent reward points (Q6) on quest completion + milestone hits | Points balance updated within 5s; redeemable on Rewards catalogue page |
| FR-S14 | System SHALL allow students to delete any portfolio entry; deletion SHALL cascade | Entry removed → AI retraining-data exclusion → audit log notes erasure |

### 1.2 Sunstone Internal Surface

| FR-ID | Requirement | Acceptance |
|---|---|---|
| FR-I1 | System SHALL serve persona-scoped views (Coordinator/Multi-Campus) with role-based access enforcement | Field-level access blocked for unauthorized roles; audit log fires on every PII view |
| FR-I2 | Coordinator view SHALL surface weekly at-risk student list per campus with intervention status | List ranked by composite at-risk score; intervention status updateable; one-click counsellor referral |
| FR-I3 | Multi-Campus dashboard SHALL show 50+ campus tiles with per-campus 4-pipeline scorecard (Engagement %, Academic %, Happiness %, Employability %) | Each tile renders within 800ms on dashboard load; drill-down to campus → cohort → student preserves filters |
| FR-I4 | Outcome Recording SHALL require multi-source verification (2 of 3: coordinator, student self-report, ATS webhook) before Score recalibration | Single-source outcomes flagged "tentative"; quarantined on conflict |
| FR-I5 | Drift + Quality Alert Console SHALL fire alerts on KS-test drift, hallucination spikes, calibration breaches, fraud signals | Each alert has runbook link; severity-classified; MTTR tracked |
| FR-I6 | DPDP + Audit View SHALL show immutable log of every PII access, consent change, formula version, erasure request | Quarterly compliance report auto-generated |
| FR-I7 | Model-Ops Console SHALL allow version promotion of F5 Quest Generation Model with rollback | Promotion blocked if eval gates fail (hallucination <2%, factuality ≥95%, bias parity, reviewer agreement ≥90%) |
| FR-I8 | HITL Review Queue SHALL surface AI-generated content for human approval with SLA enforcement | New content generation auto-pauses if queue > 18 items over 48hr SLA |

### 1.3 Recruiter Surface

| FR-ID | Requirement | Acceptance |
|---|---|---|
| FR-R1 | Public Credential Page (SU3) SHALL be accessible without login | Anyone with URL sees Score + 3-5 evidence + signed seal |
| FR-R2 | Credential SHALL fail verification deterministically if tampered | Signature invalidates → "credential no longer active" placeholder shown |
| FR-R3 | Credential SHALL respect consent state in real-time | Student toggles off → URL within 60 seconds shows "credential no longer active" |
| FR-R4 | Recruiter Lookup Tool SHALL allow anonymous credential URL verification + signup-gated name/college search | Anonymous: credential-URL only; signed-up: name/college lookup |
| FR-R5 | ATS Enrichment Layer SHALL push Score + evidence summary into integrated recruiter ATSes within 60 seconds of application | Match accuracy ≥99%; webhook delivery reliability ≥99.5% |
| FR-R6 | Outcome Capture (R4) SHALL receive webhook events from integrated ATSes and feed F7 verification | Outcomes verified only when 2+ sources agree |

---

## 2. Non-Functional Requirements

### 2.1 Performance

| NFR-ID | Requirement | Threshold |
|---|---|---|
| NFR-P1 | Web pages load (first contentful paint) | ≤ 1.5s on desktop, ≤ 2.5s on Android |
| NFR-P2 | API response time (p95) | ≤ 300ms for read; ≤ 800ms for write |
| NFR-P3 | P3 Score real-time recompute | ≤ 30s end-to-end |
| NFR-P4 | P3 Score nightly batch | ≤ 2hr for full 20K cohort |
| NFR-P5 | P2 Career Coach response (RAG) | ≤ 3s p95 |
| NFR-P6 | F5 Quest content generation | ≤ 10s per content item |
| NFR-P7 | ATS Enrichment write latency | ≤ 60s ATS event → enriched record |
| NFR-P8 | Multi-Campus dashboard | ≤ 800ms initial render for 50+ tiles |
| NFR-P9 | Pipeline event ingestion latency | ≤ 8s sustained; ≤ 30s burst |
| NFR-P10 | Public credential page TTFB | ≤ 500ms (CDN-cached) |

### 2.2 Security

| NFR-ID | Requirement | Implementation |
|---|---|---|
| NFR-S1 | Encryption at rest | AES-256 on all data stores |
| NFR-S2 | Encryption in transit | TLS 1.3 minimum; HSTS enforced |
| NFR-S3 | PII access logging | Every PII read fires immutable audit event |
| NFR-S4 | Per-tenant key derivation | Each campus has unique encryption key derived from master |
| NFR-S5 | Authentication | SSO with MFA available (mandatory for Sunstone employees) |
| NFR-S6 | Session management | 8hr idle timeout for employees, 30 days for students |
| NFR-S7 | Credential signing | Asymmetric signing (Ed25519); public verification key published |
| NFR-S8 | API authentication | OAuth 2.0 + signed JWTs with 15-min access tokens |
| NFR-S9 | Rate limiting | Per-user and per-IP throttling; abuse pattern detection |
| NFR-S10 | Penetration testing | Annual third-party pen test; quarterly internal review |
| NFR-S11 | OWASP Top 10 | Annual audit; remediation within 30 days for high-severity |

### 2.3 Accessibility

| NFR-ID | Requirement | Standard |
|---|---|---|
| NFR-A1 | Student-facing surfaces | WCAG 2.1 AA on Web + Android |
| NFR-A2 | Sunstone Internal surfaces | WCAG 2.1 AA (analyst readability is critical) |
| NFR-A3 | Public credential page | WCAG 2.1 AA (external auditors + recruiters read this) |
| NFR-A4 | Color contrast | ≥ 4.5:1 for body text, ≥ 3:1 for large text |
| NFR-A5 | Keyboard navigation | All interactive elements reachable via Tab |
| NFR-A6 | Screen reader support | Semantic HTML, ARIA labels, role attributes |
| NFR-A7 | Motion preferences | `prefers-reduced-motion` respected (no autoplay animations) |

### 2.4 Browser + Device Support

| Platform | V1 Support |
|---|---|
| Chrome (desktop) | Latest 2 versions |
| Safari (desktop) | Latest 2 versions |
| Edge | Latest 2 versions |
| Firefox | Latest 2 versions (V1.x) |
| Chrome (mobile) | Latest 2 versions |
| Safari iOS | Latest 2 versions |
| Android (Material You) | Android 11+ (API 30+) |
| Resolution | 1440x900 desktop minimum; 1280x720 acceptable; mobile single-column from 393px+ |
| Dark mode | Supported V1 |

### 2.5 Reliability

| NFR-ID | Requirement | Threshold |
|---|---|---|
| NFR-R1 | Application uptime | 99.9% rolling 30-day |
| NFR-R2 | Pipeline ingest uptime | 99.95% rolling 30-day |
| NFR-R3 | Postgres availability | 99.99% (hot standby replication) |
| NFR-R4 | Disaster recovery RTO | 4 hours |
| NFR-R5 | Disaster recovery RPO | 1 hour |
| NFR-R6 | AI provider fallback | Multi-provider (Anthropic primary, OpenAI fallback); auto-failover on 5xx burst |
| NFR-R7 | Backup cadence | Postgres: hourly snapshots + 5-min WAL; Object store: cross-region replication |
| NFR-R8 | Retention | Hot 90 days, warm 12 months, cold 7 years (DPDP minimum) |

### 2.6 Scalability

| NFR-ID | Requirement | Target |
|---|---|---|
| NFR-SC1 | Concurrent active students | 5K V1, 20K+ full scale |
| NFR-SC2 | Pipeline events / sec | 200 sustained, 2K burst V1; 800 / 8K at full scale |
| NFR-SC3 | API requests / sec | 500 V1, 2K full scale |
| NFR-SC4 | AI inference calls / sec | 50 V1, 200 full scale |
| NFR-SC5 | Storage growth | 500 GB → 5 TB+ Postgres; 2 TB → 20 TB+ object store |

### 2.7 Internationalization

| NFR-ID | Requirement | V1 |
|---|---|---|
| NFR-I1 | UI languages | English only V1; Hindi + regional in V1.x |
| NFR-I2 | Content language | Quest content, stories, calibrating questions: English V1 |
| NFR-I3 | Multi-language switching | Architecture supports it (i18next); UI deferred |

---

## 3. Compliance Requirements

| ID | Requirement |
|---|---|
| C1 | Full compliance with India's Digital Personal Data Protection Act 2023 |
| C2 | Explicit, granular, revocable consent capture before processing student PII |
| C3 | Right to erasure with cascading deletion across all systems (pipelines, AI training data, audit log PII references) |
| C4 | Immutable, tamper-evident audit log of every PII access, formula change, consent change |
| C5 | Quarterly DPDP compliance report auto-generated, reviewed by DPO |
| C6 | Anti-discrimination guardrails on Score (bias parity across gender, caste, region, college tier) |
| C7 | Per-tenant data isolation (each campus is its own logical tenant) |
| C8 | Right to data portability (JSON export of full student record within 24hr of request) |
| C9 | Children's data: students 18+ at onboarding; pre-18 cohorts require additional parental consent |
| C10 | No data sold or shared with third parties without explicit per-purpose consent |
| C11 | All AI inference logged with input/output/model version for audit replay |
| C12 | Recruiter ATS Enrichment honors consent state in real-time (revocation propagates < 60s) |

---

## 4. Technology Stack — Per Component

### 4.1 Frontend

| Component | Technology | Version | Why |
|---|---|---|---|
| Student Web | Next.js (React) | 14+ | SSR for fast cold start, large ecosystem, edge runtime support |
| Student Android | React Native | 0.74+ | Code sharing with web for components |
| Sunstone Internal Admin | Next.js (React) + Material UI tables | 14+ | Dense data tables, persona views, server components for fast loads |
| Recruiter (public credential) | Next.js static export + CDN | 14+ | Cached, fast TTFB, low cost at scale |
| Recruiter Lookup Tool | Next.js | 14+ | Same stack, optional |
| State management | Zustand / Jotai | latest | Lightweight, no Redux boilerplate |
| Styling | Tailwind CSS | 4+ | Atomic, design-system-friendly |
| Forms | React Hook Form | latest | Performance, ergonomic |
| Charts | Recharts / Visx | latest | Multi-campus dashboards |

### 4.2 Backend / API

| Component | Technology | Why |
|---|---|---|
| API Gateway | GraphQL via Apollo Server | Field-level access control, persona-scoped queries |
| Real-time | GraphQL Subscriptions over WebSocket | Score updates, dashboard refreshes |
| Auth | OAuth 2.0 + signed JWTs (jose lib) | Industry standard, integrates with Sunstone SSO |
| Backend services | Node.js (TypeScript) + Bun runtime | Sunstone team velocity, sharing types with frontend |
| Latency-critical pipelines | Go | Lower memory + faster GC for stream processing |
| Workflow orchestration | Temporal | Durable workflows for HITL approval flows, outcome verification |
| Rate limiting | Redis-based sliding window | Per-user + per-IP enforcement |
| Background jobs | BullMQ on Redis | Email/WhatsApp dispatch, Score recompute scheduling |

### 4.3 Data — Storage

| Store | Technology | Use |
|---|---|---|
| OLTP | Postgres 16 | Accounts, portfolio, quest state, applications, outcomes, consent, formula versions |
| OLAP | ClickHouse | Pipeline rollups, cohort aggregates, dashboard reads |
| Object | AWS S3 (or GCS) | Portfolio artifacts, resumes, credentials, audit log archives |
| Vector | pgvector (V1) → Pinecone (scale) | RAG embeddings for P2 Coach |
| Cache | Redis | Session, dashboard reads, rate limit counters |
| Audit log | AWS QLDB (or hash-chained S3) | Immutable, tamper-evident |

### 4.4 Data — Pipelines

| Component | Technology | Why |
|---|---|---|
| Event ingest | Apache Kafka | Industry standard, mature ecosystem |
| Stream processing | Kafka Streams (or Flink) | F1 Engagement Pipeline real-time |
| Batch ETL | Airflow | F2 Academic, F4 Employability nightly recomputes |
| Schema registry | Confluent Schema Registry | Event schema evolution |
| CDC (LMS) | Debezium | Pull from partner-college LMS without polling |

### 4.5 AI / ML

| Component | Technology | Why |
|---|---|---|
| Primary inference | Anthropic Claude API (Opus + Sonnet) | Strongest reasoning, low hallucination |
| Fallback inference | OpenAI GPT-4 API | Multi-provider redundancy |
| Specialized models | Anthropic + fine-tunes for F5 Quest Gen | Custom-tuned for Sunstone content patterns |
| RAG framework | LangChain (Python) or LlamaIndex | P2 Coach knowledge orchestration |
| Embeddings | OpenAI text-embedding-3-large | Vector DB content for P2 |
| Eval framework | Custom Python + LangSmith | P3 + F5 eval gates |
| Inference orchestration | Internal Node service | Caching, batching, fallback routing |

### 4.6 Infrastructure

| Component | Technology | Why |
|---|---|---|
| Cloud | AWS (primary) | Sunstone existing footprint (assumed); GCP backup option |
| Compute | ECS Fargate (containers) | Lower ops overhead than self-managed K8s |
| K8s (if needed) | EKS | For pipeline workloads needing more control |
| CDN | CloudFront | Public credential pages, static assets |
| DNS | Route 53 | Standard |
| Container registry | ECR | Standard AWS integration |
| Secrets | AWS Secrets Manager | Encrypted rotation |
| IAM | AWS IAM + custom RBAC layer | Cloud + application-level |

### 4.7 Observability

| Component | Technology | Why |
|---|---|---|
| Metrics | Datadog or Grafana + Prometheus | Standard, mature alerting |
| Logging | Datadog Logs or Loki | Searchable, correlated with metrics |
| Tracing | OpenTelemetry → Datadog APM | Distributed trace per request |
| Synthetic monitoring | Datadog Synthetics or Checkly | Uptime + flow validation |
| Error tracking | Sentry | Frontend + backend error grouping |
| Drift detection | Custom Python service (KS-test, calibration) | F8 alerting |

### 4.8 Deployment / CI-CD

| Component | Technology |
|---|---|
| Version control | GitHub |
| CI | GitHub Actions |
| CD | Argo CD (K8s) or AWS CodeDeploy (ECS) |
| Infrastructure as code | Terraform |
| Feature flags | LaunchDarkly or Unleash (self-hosted) |
| A/B testing | Statsig or in-house |

### 4.9 Notifications

| Channel | Technology |
|---|---|
| Push (Android) | Firebase Cloud Messaging (FCM) |
| WhatsApp | WhatsApp Business API (via Gupshup or Twilio) |
| Email | AWS SES |
| Voice (optional Pulse delivery) | Twilio or Exotel |

### 4.10 External SDKs / Integrations

| Integration | SDK / Mechanism |
|---|---|
| Sunstone existing identity | SAML 2.0 or OIDC |
| Partner college LMS | Per-LMS connector (Moodle API, custom REST) |
| Workday ATS | Workday Recruiting API + Webhook |
| Greenhouse ATS | Greenhouse Harvest API + Webhook |
| Naukri Recruiter | Naukri Recruiter API |
| Lever ATS | Lever REST API |
| Zoho Recruit | Zoho REST API |
| Reward platform | Xoxoday Plum API (Q6 redemption) |
| Coursera / NPTEL (cert verification) | Their respective verification endpoints |
| LinkedIn (badge V1.x) | LinkedIn Marketing API |

---

## 5. AI / ML Evaluation Gates (per feature)

### 5.1 P3 Employment Readiness Score

| Criterion | Threshold | Method | Block on failure? |
|---|---|---|---|
| Predictive validity | ≥ 0.6 correlation with placement outcomes | Cohort retrospective | YES — block formula promotion |
| Factuality | 100% of top 3-5 evidence items match underlying portfolio | Automated + sample audit | YES |
| Bias / fairness | No demographic skew (gender, caste, region, college tier) | Cohort-comparison eval | YES — roll back weights |
| Confidence calibration | High-conf ≥ 95% within ±5 points | Synthetic eval | YES |
| Drift | KS-test p > 0.01 cohort-over-cohort | Quarterly KS-test | Alert + retrain queue |
| Latency | Real-time ≤ 30s, batch ≤ 2hr | Production monitoring | Degrade / batch |

### 5.2 F5 Quest Generation Model

| Criterion | Threshold | Method |
|---|---|---|
| Factuality | ≥ 95% on 200-item golden set | LLM-as-judge + human |
| Hallucination | < 2% | Automated + manual sampling |
| Bias | No demographic skew | Cohort-comparison |
| Reviewer agreement (HITL) | ≥ 90% on accept/reject | Inter-reviewer audit |
| HITL SLA | < 48hr generation → decision | Production monitoring |
| Legal review pass | 100% on quarterly 50-item sample | DPO review |

### 5.3 P2 Conversational Coach

| Criterion | Threshold | Method |
|---|---|---|
| Fabrication rate | 0% (cannot claim beyond student's data) | Adversarial eval |
| Factual accuracy | ≥ 98% vs student's actual data | 200-query golden set |
| Out-of-scope rejection | ≥ 95% | Adversarial out-of-scope set |
| Counsellor referral routing | ≥ 90% on distress-signal queries | Labelled eval |
| Latency | ≤ 3s p95 | Production monitoring |

### 5.4 D3 Alignment Output

| Criterion | Threshold |
|---|---|
| Alignment % accuracy | Within ±5% of expert evaluator on 200-item set |
| Confidence calibration on sparse data | Low data → explicit low confidence surfaced |
| Alternatives surfaced | Always ≥ 2 paths |
| Bias | No demographic skew |
| Hallucinated gap items | < 1% |

### 5.5 M3 Real-Time Recruiter Tailor

| Criterion | Threshold |
|---|---|
| Recruiter-history sufficiency check | Fallback to role-level when <3 prior visits |
| Tailoring accuracy | Suggestions traceable to recruiter's historical hires |

---

## 6. Data Requirements

### 6.1 Schema (high-level)

| Entity | Storage | Notes |
|---|---|---|
| Student | Postgres | Per-tenant (campus_id) row-level security |
| Portfolio entry | Postgres + Object Store | Metadata in DB; artifact in S3 |
| Quest state | Postgres | Per-student, versioned |
| Score | Postgres + ClickHouse | Versioned per recompute |
| Application | Postgres | Status, SLA timers, outcome |
| Outcome | Postgres | Multi-source verification metadata |
| Consent state | Postgres | Audited; revocation immediate |
| Audit log | QLDB / hash-chained S3 | Immutable, append-only |
| Engagement event | Kafka → ClickHouse | Raw + rolled-up |
| Academic record | Postgres | Course-level granularity |
| Happiness signal | Postgres + ClickHouse | Per-student + campus rollup |

### 6.2 Retention

| Data class | Hot (online) | Warm | Cold (archive) |
|---|---|---|---|
| Active student records | Forever (while student is active) | — | — |
| Pipeline events | 90 days | 12 months in ClickHouse | 7 years in S3 cold |
| Outcomes (placement) | Forever | — | Anonymised after 7 years |
| Audit log | Forever | — | Forever in cold storage |
| AI inference logs | 90 days | 12 months | 7 years |
| Portfolio artifacts | While student is active | 12 months post-placement | Deleted unless retained for legal hold |

### 6.3 Backup

- **Postgres:** Hourly snapshots + continuous WAL streaming to S3 cross-region
- **ClickHouse:** Nightly snapshots; data is recomputable from Kafka source
- **Object Store:** S3 versioning + cross-region replication
- **Audit Log:** Immutable + cross-region duplicate

---

## 7. Integration Requirements

| Integration | Direction | Latency | Auth | Notes |
|---|---|---|---|---|
| Sunstone SSO | Inbound (student/employee login) | < 500ms | SAML 2.0 / OIDC | Existing infra |
| Partner LMS | Inbound (F2 data) | Daily batch + delta | Per-LMS API key | Connector per LMS type |
| Workday ATS | Bi-directional (R3 + R4) | < 60s enrichment, webhook events | OAuth 2.0 | First ATS integration V1 |
| Greenhouse | Bi-directional | < 60s | API key | V1.x |
| Naukri Recruiter | Bi-directional | < 60s | API key | V1.x |
| Lever / Zoho | Bi-directional | < 60s | OAuth / API key | V2 |
| Anthropic Claude API | Outbound (inference) | < 5s p95 | API key | Primary |
| OpenAI API | Outbound (fallback) | < 5s p95 | API key | Failover |
| FCM | Outbound (push) | < 2s | Server key | Notifications |
| WhatsApp Business | Outbound (messages) | < 5s | Business API token | Via Gupshup/Twilio |
| AWS SES | Outbound (email) | < 5s | IAM | Standard |
| Xoxoday Plum | Bi-directional (Q6) | < 5s | API key | Reward redemption |
| LinkedIn | Outbound (V1.x) | < 5s | OAuth | Credential badge |

---

## 8. Build + Test Requirements

### 8.1 Code quality
- TypeScript strict mode on all frontend + Node services
- ESLint + Prettier mandatory
- Code review required before merge
- Test coverage ≥ 70% for application code, ≥ 90% for critical paths (Score, payments, DPDP)

### 8.2 Testing layers
- Unit (Vitest / Jest)
- Integration (Pact for contract tests)
- E2E (Playwright)
- Performance (k6)
- Synthetic monitoring (always-on production checks)
- AI eval (golden sets + scheduled batch evals)

### 8.3 Deployment gates
- All tests pass
- AI eval gates pass for AI features
- DPDP audit log integrity check
- Performance regression check (no p95 > 1.2× baseline)
- Security scan (Snyk + dependency CVE check)

---

## 9. Open Technical Decisions (deferred to Phase 0)

| Decision | Options | Trade-off |
|---|---|---|
| Inference: API vs self-hosted | Anthropic/OpenAI API vs Sunstone-fine-tuned Llama 3 | Cost vs control vs latency |
| OLAP store | ClickHouse self-managed vs Snowflake | Ops cost vs per-query cost |
| Event bus | Kafka vs Apache Pulsar | Team familiarity vs features |
| Mobile framework | React Native vs Flutter | JS sharing vs performance |
| Workflow engine | Temporal vs Airflow vs custom | Durability vs complexity |
| Audit log backend | AWS QLDB vs hash-chained S3 | Managed convenience vs cost |
| LinkedIn integration timing | V1 vs V1.x | Partnership status TBD |
| Multi-region | Single India region V1 vs multi-region V1.x | Latency vs ops complexity |
