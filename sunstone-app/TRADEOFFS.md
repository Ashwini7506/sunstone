# Sunstone — V1 Tradeoffs

Honest list of design compromises taken for the V1 demo build. Each entry: what we shipped, what we'd ship if we had more runway, and why.

---

## LLM: prompt-engineered, not fine-tuned

**V1 (today):** Llama 3.1 70B via OpenRouter as primary, GPT-4o-mini as fallback. Quest content (the 4-component lesson + scorecard + task + reflection shape) is steered by a ~2000-word system prompt plus a RAG corpus of 29 PM-specific chunks.

**Why this is a hack:**
- Base model has no structural memory of Sunstone's pedagogy. Each call re-injects the entire prompt.
- The model drifts: ban "hypothetical" and it invents internal corporate data instead. Patch one drift and another appears. Prompt engineering is firefighting.
- Output style is inconsistent run-to-run: same prompt, two different quality levels.
- Slow + expensive at scale — 2000 prompt tokens per call, every call.

**V2 (fine-tune):**
- Curate 200–500 gold-standard Sunstone quests (full lesson + scorecard + task + reflection structure, in Ashwini's mentor voice).
- LoRA fine-tune Llama 3.1 8B (or Qwen 2.5 7B) on Mac MLX locally — ~1-2 hour training run.
- Deploy adapter to Together AI as a managed endpoint. Switch `LLM_BASE_URL` env var; no code change.
- Inference prompt drops to ~100 words ("Generate 16 PM quests for Milestone X, focus skills Y"). Model handles structure, voice, constraints implicitly.
- Cheaper at scale (smaller model, shorter prompts) and structurally consistent.

**Why deferred:** No training dataset exists today. Curating 200+ quests takes ~1 week. Demo can ship without it because base-model output, while inconsistent, clears the bar.

---

## Quest content: in `description` Markdown blob, no dedicated schema fields

**V1:** The 4 components (Lesson / Scorecard / Task / Reflection) are packed into one Markdown string stored on `Quest.description`. Rendered with `react-markdown` + `remark-gfm` on `/today`.

**V2:** Promote to dedicated columns — `lessonTitle`, `lessonContent`, `lessonResources` (curated YouTube / podcast / article references), `scorecard` (structured JSON with dimensions + scoring rules), plus the existing task/reflection fields. Allows individual editing, A/B testing per section, structured retrieval for RAG.

**Why deferred:** Single Markdown field lets the LLM generate everything in one shot; schema rev would mean four separate LLM calls per quest (and four chances to fail).

---

## RAG: keyword (Postgres FTS), not vector

**V1:** `RagChunk` table + Postgres `websearch_to_tsquery` for retrieval. Scoped per role. PM corpus = 29 chunks (frameworks, rubrics, approved-quest exemplars, recruiter signals, voice tics).

**V2:** Add a `pgvector` extension column + embeddings. Use a cheap embeddings provider (BGE on Together, or OpenAI `text-embedding-3-small`). Hybrid retrieval = lexical FTS + semantic cosine, reranked.

**Why deferred:** Embeddings need a separate API key/provider; small corpus (29 chunks) keyword-retrieves fine for V1. Vector wins start showing up around 200+ chunks.

---

## Roles: only PM has a RAG corpus + custom prompt tuning

**V1:** `RAG_ENABLED_ROLES = ["product-manager"]`. Other 7 roles (SWE, Data Analyst, Data Engineer, Data Scientist, UX, BA, Consultant) get LLM-only generation, no RAG grounding. Q16 chips that don't map to a role (Marketing, HR, "I want to explore") all alias to Product Manager via `role-resolver.ts`.

**V2:** Build per-role RAG corpora — SWE (DSA, system design, real Indian engineering blog posts from Razorpay/Zerodha/Cred), Data Analyst (SQL tutorials, real public datasets), etc. Add proper role taxonomies for currently-aliased chips.

**Why deferred:** Demo focuses on the PM walkthrough; user has PM-specific content ready. Other roles unlock as content arrives.

---

## Score formula: deterministic v2, not ML-calibrated

**V1:** P3 Score Engine formula v2 is `Σ (rating × confidence × roleWeight) × 100`. Confidence saturates at 1.0 from a single questionnaire event. Tuned by hand against one test user.

**V2:** Promotion gates from the Architecture doc — predictive validity ≥ 0.6 correlation with placement outcomes, 100% factuality match, no demographic skew, calibrated confidence band, drift monitoring, p95 latency <30s real-time / <2hr batch. Requires a verified outcome dataset (the F4 Employability Pipeline) which doesn't exist yet.

**Why deferred:** No outcome data without a year of student cohorts. Until then, a simple formula that moves with quest completion is honest enough.

---

## Quest selection (Q5): streak-broken FIFO, not LLM-driven

**V1:** Picks first AVAILABLE quest in `orderInMilestone`, breaks a same-difficulty streak of 3+. Doesn't read the student's calendar, exam dates, or recent submission quality.

**V2:** Variance ratio (50/25/15/10 from FRD) enforced by a planner that reads recent submission scores, time-of-day, exam calendar, recovery-from-failure signals. Optionally LLM-decided for the next 7 days at a time.

**Why deferred:** Need submission grading + calendar integration before variance logic has anything real to optimise against.

---

## Submission: reflection text only, file upload UI stub

**V1:** `/today` submit form captures `reflection` text + `selfDifficulty` (EASY/JUST_RIGHT/HARD). File upload area is a placeholder div — no actual upload wired.

**V2:** UploadThing integration (already a dependency), grading LLM that reads the submission and emits a structured score back into `SkillEvent`. Closes the loop end-to-end.

**Why deferred:** Demo flow proves the loop with reflection alone. Grading needs a rubric per quest, which scales after fine-tune.

---

## Auth: Supabase email/password only

**V1:** Email/password signup, Supabase handles auth, Prisma User row provisioned on first authenticated page load.

**V2:** Google OAuth (already half-wired), college SSO via Sunstone partner network, magic links for students without a corporate email.

**Why deferred:** Demo doesn't need SSO; email/password works for one tester walking through.

---

## Observability: console logs + `logger`, no Sentry / structured tracing

**V1:** Server logs via the in-app `logger`, written to stdout (and `/tmp/sunstone-dev.log` locally). LLM calls logged with model + latency.

**V2:** Sentry (errors), OpenTelemetry traces (LLM latency p50/p95 per generator), Mixpanel (already lazy-loaded) for user events. Cost dashboard for OpenRouter spend per cohort.

**Why deferred:** Demo doesn't need it; production scale will.

---

## Multi-tenancy: single-college Greater Noida seed only

**V1:** `Campus` table seeded with one campus row (Greater Noida, BTech ECE). All Sunstone partner colleges would feed in here.

**V2:** Per-college recruiter history pipelines (S1 from Architecture), per-college quest branch trees (S2). Coordinator console for Sunstone staff to monitor cohorts. Multi-campus dashboard with engagement / academic / happiness / employability pipelines.

**Why deferred:** Demo is one student in one college; full multi-tenant needs the operations team.

---

## Things explicitly NOT shortcut

- **Auth flow:** real Supabase, real session cookies, middleware-gated routes.
- **DB:** real Supabase Postgres, Prisma migrations, no in-memory stubs.
- **LLM call:** real OpenRouter, real Llama 3.1 70B / GPT-4o-mini fallback, no canned responses.
- **Score recompute:** runs deterministically against real SkillRating rows on every quest submission.
- **RAG retrieval:** real Postgres FTS against a real corpus, not a hard-coded fallback string.
- **Skill rating:** real LLM rates the user's actual questionnaire answers against the role's real `expectedSkills` from the seed.

The system is end-to-end real for one user. The shortcuts are scaling assumptions, not demo lies.
