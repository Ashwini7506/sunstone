# FRD — Employment Readiness

## Objective

**To make sure every Sunstone student lands the career they actually want — not the default career their stream pushes them into — while giving recruiters a signal they can trust when hiring, and Sunstone a model that scales across all 50+ partner colleges.**

That is the why. Everything else in this FRD — the score, the surfaces, the data layer — exists to deliver this outcome.

---

## Scope

### V1 — Student wedge + per-job Score + public credential (one pilot campus)

The full thesis ships in V1 because the per-job Score is the load-bearing signal — deferring it kills the whole product hypothesis. The recruiter-facing surface is the public credential page, not a hiring tool.

- **Spine:** College Recruitment Data Ingester (S1) + Branch Tree Builder (S2) — built for one pilot college first
- **Quest:** Foundation Quest Track (Q1), Branched Quests (Q2), Main/Side Quest Engine (Q3), Skill Transferability (Q4), Quest Variance Logic (Q5), Real Rewards (Q6)
- **Decision support:** Story Library (D1), Calibrating Question Bank (D2), Alignment Output (D3)
- **Display + Evaluation:** Pulse (P1), Conversational Career Coach (P2), Employment Readiness Score Engine (P3)
- **Portfolio + Resume + Matching:** Smart Portfolio (M1), Dynamic Resume Builder (M2), Real-Time Recruiter Tailor (M3), Continuous Job Matching (M4), Recruiter Relationship Manager (M5)
- **Support:** Counsellor Connect Nudge (SU1), Placement-Year Mode (SU2 — only kicks in for Year-4 cohort), Public Student Profile / Sunstone Verified Credential surface (SU3)

### V2 — Sunstone-internal operating layer

After the student wedge proves out at one pilot campus, build the internal infrastructure that lets Sunstone operate the system at scale across all 50+ campuses. Covered in detail in the Sunstone PRD.

- College Recruitment Data Ingester rolled out to all partner colleges
- Four data pipelines (Engagement, Academic Performance, Happiness Index, Employability)
- Quest Generation Model + HITL Review Workflow (AI content engine)
- Unified Internal Operating Console with persona-scoped views (Coordinator, Multi-Campus, Chatbot, Pitch Generator)
- Outcome Recording Workflow (multi-source verification)
- Drift + Data Quality Monitoring
- DPDP + Audit View

### V3 — Optional recruiter touchpoints

After the credential proves out at scale (recruiters consistently engaging with the Sunstone Verified URL), add the optional recruiter-side touchpoints. Recruiters never have to onboard — these are augmentation layers on top of their existing hiring workflow.

- Recruiter Lookup Tool — optional web tool to look up any Sunstone student's Score and evidence
- ATS Enrichment Layer — push Score + evidence into recruiter ATSes (Workday → Greenhouse / Naukri / Lever / Zoho)
- LinkedIn badge integration for the Sunstone Verified Credential
- Outcome Capture via integrated ATS webhooks (complements the multi-source verification gate)
- Internal Score Fairness Audit (Sunstone-side, not recruiter-facing)

---

## Stakeholders

The product serves three stakeholders, each with a distinct job-to-be-done. The Employment Readiness signal is the common value proposition that connects them — when the signal is sharp, all three stakeholders win at once.

### Student

**When** navigating a 4-year college journey toward a career they actually want (often outside the default career their stream pushes),
**they want to** know in real time whether they are on track, what to work on next, and how they compare to peers chasing the same career,
**so they can** stay engaged, build a defensible portfolio, and land the job they actually want — not the fallback one.

### Sunstone

**When** scaling its Pay-After-Placement model across 50+ partner colleges and 20,000+ students,
**Sunstone wants to** convert the data it already collects into a signal that lifts student employability at scale, reduces manual placement-ops work, and creates a defensible moat,
**so it can** improve placement rates, justify the existing data infrastructure, win new campus partnerships, and protect the Pay-After-Placement unit economics.

### Recruiter

**When** hiring entry-level generalist talent for a specific role at scale,
**the recruiter wants to** find the candidates most likely to convert into a placement quickly, without digging through resumes or trusting CGPA as the only filter,
**so they can** fill interview slots faster, reduce cost-per-placement, and trust the bar of every shortlist Sunstone sends them.

### Common value proposition

All three stakeholders are blocked today by the same problem — **the signal of student employability is broken.** Students cannot prove they are ready. Recruiters cannot trust the proof they are given. Sunstone cannot scale value to either side without that trust.

The Employment Readiness Score is the shared signal. When it works:

- Students see a credible path forward, with weekly visible progress
- Recruiters see candidates they can hire with confidence, surfaced upfront
- Sunstone sees a flywheel that compounds across data, placements, and revenue

One signal, three winners.

---

## Feature Breakdown

Organised by the six layers of the system. 22 features total.

### Spine layer

| ID | Feature | One-line |
|---|---|---|
| S1 | **College Recruitment Data Ingester** | Pulls historical recruitment data per partner college (who came, what roles, what skills they screen on, what offers landed) into a normalised store |
| S2 | **Branch Tree Builder** | Generates the per-college quest branch tree from the ingested recruitment data — defines which career directions exist as main quests at each campus |

### Quest Engine

| ID | Feature | One-line |
|---|---|---|
| Q1 | **Foundation Quest Track** | Common starting quests (Excel, Power BI, Tableau, basic SQL, AI agent usage) — completion = entry-level analyst readiness |
| Q2 | **Branched Quests** | College-data-driven specialised tracks (Data Analyst, Data Eng, BDA, SWE, etc.) — depth varies by branch popularity at the campus |
| Q3 | **Main / Side Quest Engine** | Lets a student pursue both college-supported (main) and aspirational (side) directions. Side-to-main promotion with brutal-honesty reality check |
| Q4 | **Skill Transferability Engine** | Graph-tagged evidence + role-fit re-weighting; switching quests doesn't reset progress |
| Q5 | **Quest Variance Logic** | Built-in struggling / easy / free / bad days; skipping shifts the projected goal post visibly. Strava-honest, no fake encouragement |
| Q6 | **Real Rewards Catalogue & Redemption** | Cash-equivalent vouchers / brand rewards earned for real quest progress, densest during the resume-building phase |

### Decision Support (at every fork)

| ID | Feature | One-line |
|---|---|---|
| D1 | **Story Library** | Real-people journey stories for every branch — what they did, what they hit, what came out of it |
| D2 | **Calibrating Question Bank** | Per-branch question sets that surface fit signals from the student |
| D3 | **Alignment Output Engine** | Generates "you fit X% with this role, you'd need to learn Y, alternatives at Z%" + optional screening test gateway |

### Display & Evaluation

| ID | Feature | One-line |
|---|---|---|
| P1 | **Pulse** | Student-facing display: where you stand right now, today's quest task, peer benchmark. Mode-gated (lighter early, daily Year 4) |
| P2 | **Conversational Career Coach** | Plain-English follow-up Q&A on the student's own data |
| P3 | **Employment Readiness Score Engine** | Recruiter-facing dynamic per-job role-fit score, computed from Smart Portfolio against role-specific expectations |

### Matching, Resume & Placement

| ID | Feature | One-line |
|---|---|---|
| M1 | **Smart Portfolio** | Auto-aggregator data layer: every quest output, certification, peer rating, project — role-tagged, time-stamped, peer-verified |
| M2 | **Dynamic Resume Builder** | Generates resume tuned to a specific job target from Smart Portfolio. Regenerates as portfolio grows |
| M3 | **Real-Time Recruiter Tailor** | When a known recruiter is arriving on campus, prompts the student to add specific skills/missions tailored to that recruiter |
| M4 | **Continuous Job Matching** | Year-appropriate opportunity surfacing (experiential → paid → FT), ranked by per-job Score |
| M5 | **Recruiter Relationship Manager** | Application tracking, SLA, auto-nudges, ghosting closure (Day 14 → treated as rejected) |

### Support

| ID | Feature | One-line |
|---|---|---|
| SU1 | **Counsellor Connect Nudge** | When score drops or disengagement detected → Sunstone counsellor booking surfaced |
| SU2 | **Placement-Year Mode** | Year 4 intensification: daily Pulse, mock interview push, resume polish, application tracker |
| SU3 | **Public Student Profile** | Recruiter-readable profile aggregating Score + Portfolio + verified work |

*Explicitly cut: Faculty Feedback Interface (blackmail risk), College Aggregate Score / Internal Dashboards / DB Chatbot (deferred to a separate Sunstone-side PRD), ATS Integrations + Bias Guardrails (deferred to Recruiter-side PRD), Goal Picker as standalone (absorbed into Alignment Output Engine D3).*

---

## User Stories

### Student stories
**Main motivation:** Build the skills and resume that get me placed, regardless of when I start or which college I'm at.

- **Q1 Foundation Quest Track** — As a student new to career thinking, I want a common starting sequence (Excel, Power BI, SQL, AI workflows) so I have a baseline employability foundation regardless of which branch I pick.
- **Q2 Branched Quests** — As a student picking a direction, I want career-specific quests in directions my college actually recruits for, so the path I walk is winnable.
- **Q3 Main/Side Quest** — As a student with an aspiration my college doesn't support, I want the system to honour it as a side quest but tell me honestly that I'm walking it alone.
- **Q4 Skill Transferability** — As a student switching career direction, I want my existing evidence to carry over so I don't restart from zero.
- **Q5 Quest Variance Logic** — As a student, I want the system to be honest with me when I skip — show me the goal post moving, don't pretend I'm fine.
- **Q6 Real Rewards** — As a student grinding through the hardest stretch, I want real cash-equivalent rewards for real progress to pull me through bad days.
- **D1 Story Library** — As a student deciding which branch to take, I want to read real stories of people who took each path so I can decide based on lived experience.
- **D2 Calibrating Question Bank** — As a student unsure of fit, I want the system to ask me calibrating questions so it can tell me where I genuinely fit.
- **D3 Alignment Output** — As a student, I want to know how well I fit a specific role and what I'd need to close the gap.
- **P1 Pulse** — As a student, I want one screen that tells me where I stand right now and what today's task is.
- **P2 Career Coach** — As a student, I want to ask plain-English questions about my own data and get answers.
- **P3 Score (student view)** — As a student, I want to see how I fit different roles so I can decide which direction to pursue.
- **M1 Smart Portfolio** — As a student, I want every output of my work captured and tagged automatically so I don't have to maintain a portfolio manually.
- **M2 Dynamic Resume Builder** — As a student applying, I want a resume tuned to the specific job, not a generic one.
- **M3 Real-Time Recruiter Tailor** — As a student when a recruiter is coming to my campus, I want the system to prompt me to add what THAT recruiter typically values.
- **M4 Continuous Job Matching** — As a student, I want job matches that scale with my actual capability over time.
- **M5 Recruiter Relationship Manager** — As a student, I want every application tracked, recruiters nudged, and closure if they ghost.
- **SU1 Counsellor Connect Nudge** — As a student, I want a counsellor nudge when I'm slipping, before I disengage entirely.
- **SU2 Placement-Year Mode** — As a Year-4 student, I want the system to intensify because the stakes are now real.
- **SU3 Public Student Profile** — As a student, I want a profile recruiters can read holistically — not just a one-page resume.

### Sunstone stories
**Main motivation:** Lift placement rate across 50+ partner colleges by turning every step of the quest into compounding revenue.

- **S1 College Recruitment Data Ingester** — As Sunstone's data team, I want recruitment history per partner college ingested into a normalised store, so we have one source of truth on who hires whom at each campus.
- **S2 Branch Tree Builder** — As Sunstone product, I want a quest branch tree generated per college from real recruiter data, so the path a student walks is grounded in their college's pipeline, not abstract jobs.
- **P3 Score Engine (Sunstone view)** — As Sunstone leadership, I want a versioned, auditable per-job Score, so we can defend every recruiter recommendation and roll back if the formula breaks.
- **V2 Internal Dashboards + DB Chatbot** — As Sunstone placement / ops / leadership, I want dashboards and plain-English query over student data so we can act without writing SQL.
- **Outcome Feedback Loop** — As Sunstone's product team, I want placement outcomes feeding back into Score calibration so it sharpens with every cohort.
- **Data Quality + Drift Monitoring** — As the team owning the Score, I want alerts when distribution or calibration drift, so the Score doesn't quietly go wrong.

### Recruiter stories
**Main motivation:** Hire cream fast, with confidence, without screening cost or broken signals — and without onboarding onto yet another hiring tool.

- **Sunstone Verified Credential (R1)** — As a recruiter, when a Sunstone student applies through my normal channel (Google Form / careers page / ATS), I want their resume to carry a credible per-job Score I can verify in one click, so I don't have to dig through resumes to find cream.
- **Public verification page (SU3)** — As a recruiter clicking a credential URL, I want a clean public page showing the Score, evidence highlights, and verification metadata, so I can trust the signal without logging into yet another product.
- **Optional Recruiter Lookup Tool (R2)** — As a recruiter actively sourcing, I want an optional lookup tool where I can search any Sunstone student by name / college / credential URL, so I can verify or explore candidates outside my normal funnel.
- **Optional ATS Enrichment (R3)** — As a recruiter using Workday / Greenhouse / Naukri, I want Sunstone's Score and evidence summary enriched directly onto Sunstone applicants in my existing ATS, so the signal lands in my existing workflow without forcing me to switch tools.
- **Internal Score Fairness Audit (R9)** — As Sunstone-side legal / DPO, I want continuous audit on the Score formula itself for demographic bias, so the credential remains defensible at the source.

---

## Process Flows

ASCII workflows for the corrected system. Each flow names the feature ID being activated.

### F1 — Student Lifecycle (Onboarding → Placement)

```
┌────────────────────────────────────────────┐
│  Student logs in via Sunstone SSO           │
└────────────────────┬───────────────────────┘
                     ▼
┌────────────────────────────────────────────┐
│  System reads college (S1) → loads branch  │
│  tree for THIS campus (S2)                 │
└────────────────────┬───────────────────────┘
                     ▼
┌────────────────────────────────────────────┐
│  Student enters Foundation Quest Track (Q1)│
│  + Smart Portfolio (M1) starts capturing   │
└────────────────────┬───────────────────────┘
                     ▼
┌────────────────────────────────────────────┐
│  At first fork: stories (D1) + calibrating │
│  questions (D2) + alignment output (D3)    │
│  → student picks a branch                  │
└────────────────────┬───────────────────────┘
                     ▼
              ◇──────┴──────◇
              Branch supported
              by college?
              ◇──────┬──────◇
              │             │
            Yes             No
              │             │
              ▼             ▼
┌──────────────────────┐ ┌──────────────────────┐
│ Main Quest path (Q2) │ │ Side Quest path (Q3) │
│ — full support       │ │ — honoured + reality │
│ + Continuous Match   │ │   check given         │
│   (M4)               │ │                      │
└──────────┬───────────┘ └──────────┬───────────┘
           └────────────┬────────────┘
                        ▼
┌────────────────────────────────────────────┐
│  Daily Quest Cycle runs (see F2)            │
│  Real Rewards (Q6) earned on completion     │
│  Dynamic Resume (M2) regenerates             │
└────────────────────┬───────────────────────┘
                     ▼
              ◇──────┴──────◇
              Year 4 reached?
              ◇──────┬──────◇
              │             │
              No            Yes
              │             │
              ▼             ▼
┌──────────────────────┐ ┌──────────────────────┐
│ Continue quest loop  │ │ Placement-Year Mode  │
│                      │ │ (SU2) activates      │
└──────────────────────┘ └──────────┬───────────┘
                                    ▼
                  ┌──────────────────────────────┐
                  │ Recruiter arrives → Real-Time│
                  │ Tailor (M3) prompts resume   │
                  │ tuning for this recruiter    │
                  └──────────────┬───────────────┘
                                 ▼
                  ┌──────────────────────────────┐
                  │ Student applies → Recruiter  │
                  │ Relationship Manager (M5)    │
                  │ tracks + closes ghosting     │
                  └──────────────┬───────────────┘
                                 ▼
                  ┌──────────────────────────────┐
                  │ Placement outcome logged →   │
                  │ Outcome Feedback Loop (see F8)│
                  └──────────────────────────────┘
```

### F2 — Daily Quest Cycle (the heartbeat)

```
┌────────────────────────────────────────────┐
│  Cron fires (daily in Y4, weekly otherwise)│
└────────────────────┬───────────────────────┘
                     ▼
┌────────────────────────────────────────────┐
│  Quest Variance Logic (Q5) picks today's   │
│  task: hard / easy / free / bad — based on │
│  student's position in their quest         │
└────────────────────┬───────────────────────┘
                     ▼
┌────────────────────────────────────────────┐
│  Pulse (P1) renders single screen:         │
│  - today's task                            │
│  - quest progress + goal post              │
│  - Score (P3) per current branch           │
│  - peer benchmark (own college, same goal) │
└────────────────────┬───────────────────────┘
                     ▼
              ◇──────┴──────◇
              Score dropped or
              disengagement detected?
              ◇──────┬──────◇
              │             │
            Yes             No
              │             │
              ▼             │
┌──────────────────────┐    │
│ Counsellor Connect   │    │
│ Nudge (SU1) surfaces │    │
│ booking option       │    │
└──────────┬───────────┘    │
           └────────────┬────┘
                        ▼
┌────────────────────────────────────────────┐
│  Pulse delivered (push + WhatsApp + email) │
└────────────────────┬───────────────────────┘
                     ▼
              ◇──────┴──────◇
              Student completes
              today's task?
              ◇──────┬──────◇
              │             │
            Yes             No
              │             │
              ▼             ▼
┌──────────────────────┐ ┌──────────────────────┐
│ Smart Portfolio (M1) │ │ Goal post shifts     │
│ updated              │ │ further (Q5 logic)   │
│ Real Reward (Q6)     │ │ Visible on next Pulse│
│ credited if          │ │                      │
│ milestone hit        │ │                      │
└──────────┬───────────┘ └──────────┬───────────┘
           └────────────┬────────────┘
                        ▼
┌────────────────────────────────────────────┐
│  Conversational Career Coach (P2) available│
│  for follow-up Q&A                          │
└────────────────────────────────────────────┘
```

### F3 — Branch Fork Decision

```
┌────────────────────────────────────────────┐
│  Student reaches a fork in the quest        │
│  (e.g., after Foundation, picking branch)  │
└────────────────────┬───────────────────────┘
                     ▼
┌────────────────────────────────────────────┐
│  Story Library (D1) surfaces 3-5 alumni    │
│  stories for each available branch         │
└────────────────────┬───────────────────────┘
                     ▼
┌────────────────────────────────────────────┐
│  Calibrating Question Bank (D2) presents   │
│  fit-signal questions                      │
└────────────────────┬───────────────────────┘
                     ▼
┌────────────────────────────────────────────┐
│  Alignment Output Engine (D3) computes:    │
│  - "you fit X% with role A"                │
│  - "to close gap, learn Y"                 │
│  - "alternatives B at Z%, C at W%"         │
│  - optional screening test offered          │
└────────────────────┬───────────────────────┘
                     ▼
              ◇──────┴──────◇
              Branch in college's
              recruiter base?
              ◇──────┬──────◇
              │             │
            Yes             No
              │             │
              ▼             ▼
┌──────────────────────┐ ┌──────────────────────┐
│ Branch added as Main │ │ Branch added as Side │
│ Quest (Q3)           │ │ Quest (Q3) with      │
│                      │ │ reality check (F4)   │
└──────────────────────┘ └──────────────────────┘
```

### F4 — Side Quest Promotion (with reality check)

```
┌────────────────────────────────────────────┐
│  Student requests: promote Side Quest →    │
│  Main Quest                                 │
└────────────────────┬───────────────────────┘
                     ▼
┌────────────────────────────────────────────┐
│  System surfaces brutal-honesty reality    │
│  check:                                     │
│  - "Your college hasn't had recruiters     │
│     for this role in 3 years."             │
│  - "Walking this alone — we cannot         │
│     deliver matches here."                 │
│  - "Outcome probability vs main quest: X%" │
└────────────────────┬───────────────────────┘
                     ▼
              ◇──────┴──────◇
              Student still wants
              to promote?
              ◇──────┬──────◇
              │             │
            Yes             No
              │             │
              ▼             ▼
┌──────────────────────┐ ┌──────────────────────┐
│ Side promoted to     │ │ Side Quest remains   │
│ Main. Quest tree     │ │ parallel             │
│ restructures around  │ │                      │
│ new direction.       │ │                      │
│ Score (P3) recomputes│ │                      │
│ Resume (M2)          │ │                      │
│ regenerates          │ │                      │
└──────────────────────┘ └──────────────────────┘
```

### F5 — Quest Switch + Skill Transferability

```
┌────────────────────────────────────────────┐
│  Student opens Quest settings → switches   │
│  Main Quest direction                       │
└────────────────────┬───────────────────────┘
                     ▼
┌────────────────────────────────────────────┐
│  Skill Transferability Engine (Q4) re-     │
│  scores existing evidence against new role │
└────────────────────┬───────────────────────┘
                     ▼
┌────────────────────────────────────────────┐
│  Student sees:                              │
│  - X% of current evidence carries directly │
│  - Y% carries partially                    │
│  - Z% does not apply                       │
│  - new quests required to fill gap         │
└────────────────────┬───────────────────────┘
                     ▼
┌────────────────────────────────────────────┐
│  Score (P3) recomputes for new role        │
│  Dynamic Resume (M2) regenerates against   │
│  new target                                 │
│  Branched Quests (Q2) tree reshapes        │
└────────────────────────────────────────────┘
```

### F6 — Real-Time Recruiter Tailor (campus arrival)

```
┌────────────────────────────────────────────┐
│  Recruitment data shows: Recruiter X       │
│  arriving at Campus Y on date Z            │
└────────────────────┬───────────────────────┘
                     ▼
┌────────────────────────────────────────────┐
│  System reads Recruiter X's historical     │
│  hiring profile from S1 data               │
│  (roles, skills, evidence patterns)        │
└────────────────────┬───────────────────────┘
                     ▼
┌────────────────────────────────────────────┐
│  For each student at Campus Y in matching  │
│  branches: Real-Time Tailor (M3) computes  │
│  - what's missing from their resume        │
│  - what to emphasise                       │
└────────────────────┬───────────────────────┘
                     ▼
┌────────────────────────────────────────────┐
│  Pulse surfaces prompt: "Recruiter X is    │
│  coming. Add these to your resume:         │
│  - skill A you have but didn't list        │
│  - mission B that matches what they value" │
└────────────────────┬───────────────────────┘
                     ▼
              ◇──────┴──────◇
              Student
              accepts?
              ◇──────┬──────◇
              │             │
            Yes             No
              │             │
              ▼             ▼
┌──────────────────────┐ ┌──────────────────────┐
│ Dynamic Resume (M2)  │ │ Resume stays generic │
│ regenerates tuned to │ │ — student bears risk │
│ Recruiter X          │ │                      │
└──────────┬───────────┘ └──────────────────────┘
           ▼
┌────────────────────────────────────────────┐
│  Score (P3) for Recruiter X's role         │
│  recomputes with the new evidence emphasis │
│  Updated credential (SU3) issued; student  │
│  applies through Recruiter X's normal      │
│  channel — credential travels with them    │
└────────────────────────────────────────────┘
```

### F7 — Recruiter Relationship Manager (ghosting closure)

```
┌────────────────────────────────────────────┐
│  Student applies for a role                 │
└────────────────────┬───────────────────────┘
                     ▼
┌────────────────────────────────────────────┐
│  M5 creates application record + SLA       │
│  (10-day response expectation)             │
└────────────────────┬───────────────────────┘
                     ▼
              ◇──────┴──────◇
              Recruiter responded?
              ◇──────┬──────◇
              │             │
              ▼             ▼
       ┌──────────┐  ┌─────────────────┐
       │ Response │  │ Day 5: nudge    │
       │ logged   │  │ Day 10: nudge   │
       └─────┬────┘  │ Day 14: marked  │
             │       │   "no response  │
             │       │   = rejected"   │
             │       └────────┬────────┘
             └────────┬───────┘
                      ▼
┌────────────────────────────────────────────┐
│  Outcome logged → feeds Outcome Feedback   │
│  Loop (F8)                                  │
└────────────────────────────────────────────┘
```

### F8 — College Recruitment Data Ingestion + Score Loop

```
┌────────────────────────────────────────────┐
│  Per partner college: pull historical      │
│  recruitment data (S1)                     │
│  - companies that came                     │
│  - roles hired                             │
│  - skills screened                         │
│  - offers landed                           │
└────────────────────┬───────────────────────┘
                     ▼
┌────────────────────────────────────────────┐
│  Branch Tree Builder (S2) generates per-   │
│  college branch tree                       │
└────────────────────┬───────────────────────┘
                     ▼
┌────────────────────────────────────────────┐
│  All student Smart Portfolios (M1) ingested│
│  into Score Engine (P3)                    │
└────────────────────┬───────────────────────┘
                     ▼
┌────────────────────────────────────────────┐
│  P3 computes per-student per-role Score    │
│  (versioned, auditable)                     │
└────────────────────┬───────────────────────┘
                     ▼
┌────────────────────────────────────────────┐
│  Drift monitoring watches distribution     │
│  + calibration                              │
└────────────────────┬───────────────────────┘
                     ▼
              ◇──────┴──────◇
              Drift detected?
              ◇──────┬──────◇
              │             │
            Yes             No
              │             │
              ▼             ▼
┌──────────────────────┐ ┌──────────────────────┐
│ Alert + retraining   │ │ Continue              │
│ queued               │ │                       │
└──────────────────────┘ └──────────────────────┘
```

### F9 — Outcome Feedback Loop

```
┌────────────────────────────────────────────┐
│  Placement happens (offer / no offer /     │
│  accepted)                                  │
└────────────────────┬───────────────────────┘
                     ▼
┌────────────────────────────────────────────┐
│  Outcome recorded (company, role, salary,  │
│  accepted?)                                 │
└────────────────────┬───────────────────────┘
                     ▼
┌────────────────────────────────────────────┐
│  Feedback Loop matches outcome to Smart    │
│  Portfolio + Score at time of placement    │
└────────────────────┬───────────────────────┘
                     ▼
              ◇──────┴──────◇
              Score predicted
              accurately?
              ◇──────┬──────◇
              │             │
            Yes             No
              │             │
              ▼             ▼
┌──────────────────────┐ ┌──────────────────────┐
│ Reinforces current   │ │ Calibration drift    │
│ weights              │ │ flagged → P3 retunes │
└──────────┬───────────┘ └──────────┬───────────┘
           └────────────┬────────────┘
                        ▼
┌────────────────────────────────────────────┐
│  Next cohort gets sharper Score             │
│  Branch tree (S2) updates if new            │
│  recruiters / new roles surfaced            │
└────────────────────────────────────────────┘
```


---

## Assumptions

What we are taking as true for this product to work. Each one is a real risk if it turns out false.

### Data assumptions
- **Sunstone's existing student data is accurate, accessible, and structured** — LMS activity, attendance, course outcomes, placement records can be queried at scale without manual cleanup.
- **Per-college historical recruitment data is available and reliable** — which companies came, roles hired, skills screened, offers landed. Without this, the Spine layer cannot exist.
- **Placement outcome data is reliable and attributable to specific students** — we can match every placement back to the student's Smart Portfolio snapshot at the time of placement, so the Outcome Feedback Loop actually works.
- **A meaningful 4-year history of placed-alumni data exists** — without it, the peer benchmark, branch tree, and Story Library cannot be credibly populated.
- **Recruiter arrival schedule is known a few days in advance** — for the Real-Time Recruiter Tailor (M3) to prompt students in time.

### User behaviour assumptions
- **Students will engage with the quest at the intensity matched to their stage** — light in Years 1-2, active in Year 3, daily in Year 4. The mode-gating must match real attention curves.
- **Students will accept the brutal-honesty reality check** on side quest promotion and skipped tasks — and not abandon the product over it.
- **Real cash-equivalent rewards are motivating enough to pull students through the resume-building phase** — if rewards feel too small or too distant, the quest engine loses traction.
- **Sunstone counsellors are willing to take warm-handed-off bookings** from the Counsellor Connect Nudge surface. The student side cannot route students into a counsellor team that doesn't have capacity.
- **Recruiters will adopt the per-job dynamic Score and tailored resume** as an evaluation signal. If they revert to CGPA-anchored screening, V3 stalls.

### System assumptions
- **AI model access (Claude / similar) is stable and cost-effective at the scale needed.** Per-job dynamic Score + Pulse + Career Coach + Real-Time Recruiter Tailor across 20,000+ students = significant token volume.
- **Sunstone's data infrastructure can run the Score refresh + branch tree generation per college without breaking other workloads.**
- **Partner colleges allow Sunstone to extend the LMS** with the new quest, Pulse, and resume surfaces. This is a Sunstone-vs-partner-college contractual question.
- **Reward platform partnership is in place** (Xoxoday-type or equivalent voucher / gift card / brand-reward platform) — without it, the Real Rewards layer cannot redeem at scale.

### Legal / compliance assumptions
- **The Smart Portfolio + Score data layer is permitted under DPDP Act** (Indian data protection law) and any college-level data-sharing agreements. Student PII flowing into the AI layer is consented and auditable.
- **Surfacing the per-job Score and tailored resume to recruiters is allowed** under whatever student-recruiter consent flow Sunstone uses today.
- **Outcome data (salary, company, accepted/declined) can be stored and reused** for Score calibration without violating any agreement Sunstone has with recruiters or alumni.
- **The brutal-honesty side-quest reality check is delivered in a way that does not create misrepresentation liability** — language reviewed by legal.

---

## Dependencies

What we need from other teams and external systems to actually ship.

### Internal Sunstone teams
- **Engineering** — read access to LMS, attendance, course outcomes, placement records, AND per-college historical recruitment data. Ownership of the data-pipeline build (S1 ingester, Smart Portfolio M1, Score Engine P3), drift monitoring, and the Pulse cron.
- **Placement team** — counsellor capacity to absorb warm hand-offs from the Counsellor Connect Nudge. Without that capacity the nudge becomes a dead end.
- **Existing skill-upgrade product team** — clear ownership of the activity capture layer. Quest outputs, sprints, hackathons, peer ratings continue to be logged in structured form, ideally with an internal API the Score Engine can read.
- **Legal / compliance** — DPDP Act review on student PII flowing into AI, side-quest reality-check language sign-off, recruiter-side data agreements review.
- **Sales** — alignment to use the per-college branch tree + placement-rate flywheel as a lever in new partner-college pitches.
- **Content / Story team** — to author and maintain the Story Library (D1) and the Calibrating Question Bank (D2). Stories require curated alumni interviews per branch.

### External systems
- **AI model provider (Anthropic / OpenAI / similar)** — stable API access at scale, agreed unit cost, rate limits that survive 20,000+ students × Pulse + Career Coach + Real-Time Recruiter Tailor.
- **Reward platform partnership** (Xoxoday Plum, GyFTR, Magicpin, or equivalent) — for the Real Rewards Catalogue & Redemption (Q6). Cash-equivalent voucher inventory + redemption API.
- **ATS partners (Workday, Greenhouse, Naukri Recruiter, Lever, Zoho Recruit)** — V3 integrations to push Score + evidence enrichment onto Sunstone applicants already in the recruiter's ATS. Sunstone never sends shortlists; recruiters keep their existing application channels.
- **Partner college LMS contracts** — contractual right to extend the existing student-facing surfaces with the quest, Pulse, dynamic resume, and reward redemption flows.
- **Notification infra** — WhatsApp Business API, push-notification service, email service. Multi-channel delivery is non-negotiable given the < 8-second-attention-span constraint.

### Data dependencies
- **Per-college historical recruitment data** — without it, the Spine (S1, S2) does not exist. Includes companies that came, roles hired, skills screened, offers landed, by year, by campus.
- **Historical placement outcomes** — alumni-level placement data (company, role, salary, accepted/declined) tied to each placed student. Feeds Story Library (D1), peer benchmarks, Outcome Feedback Loop.
- **Recruiter role taxonomy** — a standard categorisation of role types (SWE, PM, designer, analyst, sales, ops, etc.) with sub-roles and skill-weight maps. The dynamic per-job Score depends on it.
- **Recruiter arrival schedule** — at least a few days of lead time before a recruiter walks on campus, for M3 to work.
- **Initial cohort benchmark seed** — for V1 Pulse to render meaningful peer benchmarks on day one, we need a minimum cohort of placed students per branch per campus.

### Decision dependencies (exec-level sign-offs)
- **Quest engine as the heart of the product** — leadership commitment to position the system as a quest-based growth engine, not another dashboard.
- **Real rewards budget** — what is the per-cohort reward spend, what is the redemption cap per student, what counts as a reward-worthy milestone.
- **Brutal-honesty reality check language** — sign-off on how the system tells a student their college doesn't recruit for their aspiration.
- **Privacy policy update** — student-facing language explaining how their data feeds the AI layer, how the Score is computed, and how it is surfaced to recruiters.
- **Pulse cadence + channel mix** — sign-off on Pulse via push + WhatsApp + email, plus the Placement-Year Mode escalation.
- **Score formula audit owner** — single accountable person who signs off on per-role weight changes.
- **Pricing model for V2 and V3 surfaces** — whether the per-college branch tree + outcomes data is monetised in new campus partnerships, and whether recruiters pay per-placement on the Smart Matching surface.
