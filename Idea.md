# Idea — Employment Readiness

A new student-quality signal that replaces CGPA, personalised to each student's chosen career goal, built entirely from data Sunstone already collects, and exposed through three connected surfaces — student, college, and recruiter.

---

## Problem Statement

AI has collapsed the entry-level workforce into generalist builders. The signals Indian higher education still uses to grade students were built for the old world, and they no longer predict employment.

**The signals that no longer work:**
- **CGPA** — discipline against a 5 to 10 year old syllabus, not capability against today's job market.
- **Attendance** — measures compliance, not learning.
- **Course value** — completion on a transcript does not tell a recruiter whether the student can do the job.

A lot has shifted on the student side too. The current cohort grew up on TikTok and Instagram, and the median attention span on passive content is under eight seconds — lectures cannot compete with the feed for cognitive bandwidth. AI has not landed as a productivity tool either; it has landed as a digital friend. Students think out loud to Claude before they think out loud to humans. Free access to top-tier AI models means the bottleneck is no longer access to material — it is direction, feedback, and evidence.

On top of that, students today are trying to explore careers their stream was never designed for. A mechanical engineering student wants to be an SWE. An ECE grad dreams of becoming a PM. A BBA student wants to break into data science. These cross-stream ambitions are now the norm, not the exception, but the system around them — curriculum, faculty, peer reference frame — still assumes they will go into their stream's default career.

This fallacy creates a specific kind of damage in Tier 2 and Tier 3 colleges. Students see Tier 1 students closing the careers they actually want, conclude they cannot compete, and silently disengage. The psychological strain compounds across semesters until they stop trying. The mass outcomes are predictable — government exam preparation, further studies as a stalling tactic, or underemployment in jobs nowhere near their original ambition.

Recruiters have moved in the opposite direction. They now want a holistic picture across the four years — projects shipped, problems solved, peer feedback, growth trajectory — and the bar to get a callback is higher than it was in 2022. They will not dig through resumes to find the cream student; the signal has to be surfaced upfront.

**The mismatch in one line:**
Colleges measure what no longer matters. Students no longer engage with what is measured. Recruiters no longer trust the signal those measurements produce. All three sides have moved away from each other.

---

## High Level Solution

Build a **quest-based career growth system** that takes every Sunstone student — at any stage, any level — through a systematic path toward placement, anchored to what their specific college can actually deliver. Four layers stack together to make this work.

**Layer 1 — The Spine: College Recruitment Data**

The product is not built on a generic universe of jobs. It is built on the actual recruitment history of each Sunstone partner college. The system reads which companies come to that campus, which roles they hire for, what skills they screen on. That data determines which career branches exist in the quest for a student at that college. A student at Campus A sees a different quest tree from a student at Campus B, because the recruiter pipelines are different. No abstract jobs. No false hope.

**Layer 2 — The Quest Engine**

This is the growth machine.

- **Foundation phase** — common starting skills (Excel, Power BI, Tableau, basic SQL, AI agent usage). Enough to qualify for an entry-level analyst role on completion. Painful, slow, the hardest stretch because the student is starting from near-nothing. Rewards densest here.
- **Branching phase** — fans out into career directions actually supported by the college's recruiter data (Data Analyst, Data Eng, BDA, SWE, etc.). At each fork: stories of real people who took the path, calibrating questions, an alignment output (*"you fit X%, would need to learn Y, here are Z alternatives"*), optional screening tests.
- **Main quest vs side quest** — Supported paths = main quest. Aspirations outside the college's recruiter base = side quest, honoured but with brutal honesty: *"PM is great. Your college doesn't get PM recruiters. You're walking this alone."*
- **Skill transferability** — Switching quests doesn't reset progress. Evidence is graph-tagged; the resume regenerates against the new target.
- **Strava-honest variance + real rewards** — Daily tasks come with real variance (struggling, easy, free, bad days). Skipping shifts the goal post visibly. Real cash-equivalent rewards pull the student through the hardest stretches.

**Layer 3 — Display & Evaluation: Pulse + Per-job Score**

- **Pulse** — student-facing display. Single screen showing where they stand right now, today's quest task, recent progress, peer benchmark. Mode-gated by year (lighter early, daily in Year 4).
- **Employment Readiness Score** — recruiter-facing evaluation. **Dynamic per job role.** The same student is 90+ for a PM role and 10 for an SWE role on the same evidence, because the Score reads the portfolio against the *specific role's expectations*. The Score is the bridge between the quest engine and the recruiter's hiring decision.

**Layer 4 — Matching, Resume, and Placement**

- **Smart Portfolio** — data layer where every quest output, certification, peer rating, project lives. Role-tagged, time-stamped, peer-verified.
- **Dynamic Resume** — built from Smart Portfolio, generated per job target. When a known recruiter is about to arrive on campus, the system prompts the student to add the specific skills and accomplishments that match what this recruiter typically hires for. Resume is recompiled per-recruiter, real-time.
- **Continuous Job Matching** — richer matches as the student progresses. Years 1-2: experiential internships. Year 3: paid internships. Year 4: full-time roles.
- **Recruiter Relationship Manager** — tracks every application, sets SLA, auto-nudges, closes ghosting (Day 14 → "no response — treat as rejected"). Gives students real closure.

**The flywheel this creates**

```
Better-trained students from the quest engine
              ↓
Recruiter sees consistent cream
              ↓
Recruiter's screening load drops
              ↓
More recruiters come to Sunstone, inbound
              ↓
Sunstone's outbound recruiter-acquisition cost falls
              ↓
Placement rate rises
              ↓
Placement reputation grows
              ↓
More students enrol in Sunstone-partnered colleges
              ↓
Sunstone revenue compounds per cohort
              ↓
Loop tightens, every cycle reinforces the previous
```

**Why this works specifically for Sunstone**

Sunstone owns the operating system inside 50+ partner colleges. Sunstone holds historical recruitment data per campus. Sunstone is financially gated by placements via Pay-After-Placement. The data, the incentive, and the distribution are in the same hands. No other Indian player has all three. The product replaces multiple cost centres Sunstone funds today — placement-ops, outbound recruiter work, enrolment marketing — with one compounding system.

**How the solution maps onto every problem we identified**

- **CGPA / Attendance / Course-value are broken signals** → per-job Score replaces them as the recruiter-facing signal
- **AI collapsed roles into generalists** → quest's foundation + branched skills produce cross-functional capability
- **Eight-second attention span** → Pulse is one screen, one task at a time
- **AI as digital friend, free AI access** → product delivers what AI alone can't: direction, sequenced quests, feedback, real rewards, recruiter visibility
- **Cross-stream career ambition** → side quest honours it without lying about college support
- **Tier 2/3 psychological strain** → peer benchmark scoped to own college + same career goal; branches are college-supported so paths are winnable
- **Recruiters want holistic, cream, signal upfront** → per-job Score + tailored Resume + verified portfolio = surfaced upfront
- **Mass fallback to gov exams / underemployment** → real rewards + visible quest progress = credible alternative
- **Karan-the-over-planner** → quest forces ONE task at a time, refuses to let him hide in spreadsheets
- **Karan-the-drifter** → stories + calibrating questions + low-stakes branch exploration without forcing commitment
- **Resume that passes ATS but can't be talked about** → quest produces real, peer-verified, role-tagged evidence; every line defensible
