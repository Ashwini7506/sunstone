/**
 * PM RAG corpus seed. Idempotent (deletes existing PM rows then re-inserts).
 *
 * Includes: PM frameworks (RICE, ICE, AARRR, CIRCLES, JTBD, PRD template),
 * skill rubrics (what "good" looks like per PM skill), and a handful of
 * approved quest examples to anchor F5 style.
 *
 * Run: npx tsx prisma/seed-pm-rag.ts
 */
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

const ROLE = "product-manager";

const CHUNKS: Array<{
  source: "framework" | "rubric" | "approved-quest" | "recruiter-signal";
  title: string;
  content: string;
  tags: string[];
}> = [
  // ── FRAMEWORKS ───────────────────────────────────────────────────────
  {
    source: "framework",
    title: "RICE Prioritisation",
    content:
      "RICE = Reach × Impact × Confidence ÷ Effort. Used to rank features when capacity is constrained. Reach: how many users affected per quarter. Impact: 0.25 (low) / 0.5 (medium) / 1 (high) / 2 (massive). Confidence: 50% (low evidence), 80% (medium), 100% (high). Effort: person-months. Score = (Reach × Impact × Confidence) / Effort. Pitfalls: inflating confidence, ignoring strategic value, treating Reach as a vanity metric. Good PMs include Reach grounded in usage data, not aspirational TAM.",
    tags: ["prioritisation", "frameworks", "decision-making"],
  },
  {
    source: "framework",
    title: "ICE Scoring",
    content:
      "ICE = Impact × Confidence × Ease. Lightweight cousin of RICE. Each scored 1-10. Use ICE for fast triage when you don't have user reach data (early-stage products). Combine multiple PMs' independent ICE scores and discuss outliers — that's where alignment problems hide. ICE breaks down for high-reach low-effort items because it doesn't capture absolute impact.",
    tags: ["prioritisation", "frameworks", "early-stage"],
  },
  {
    source: "framework",
    title: "AARRR Pirate Metrics",
    content:
      "Acquisition → Activation → Retention → Revenue → Referral. Five funnel stages each PM should instrument. Acquisition = sign-ups, first visits. Activation = aha moment (e.g., first PivotTable built, first message sent). Retention = D1, D7, D30 return. Revenue = first conversion. Referral = invites sent, viral coefficient. Common PM mistake: optimising acquisition while activation < 30%. Fix the funnel from middle out.",
    tags: ["metrics", "growth", "frameworks"],
  },
  {
    source: "framework",
    title: "CIRCLES Method (Product Sense interview)",
    content:
      "C — Comprehend situation (Why is this product/feature being built?). I — Identify the customer (Who? Demographics, jobs-to-be-done). R — Report customer needs (Pain points, current alternatives). C — Cut through prioritisation (RICE or judgment). L — List solutions (Brainstorm, not first idea). E — Evaluate trade-offs (Cost vs value vs risk). S — Summarize recommendation. Used in PM interviews to structure product design answers without rambling.",
    tags: ["product-sense", "interview", "frameworks"],
  },
  {
    source: "framework",
    title: "Jobs-To-Be-Done (JTBD)",
    content:
      "Users don't buy products, they hire them for a job. JTBD frame: 'When [situation], I want to [motivation], so I can [outcome].' Example: 'When I'm preparing for placements, I want to know what skills my college actually places into, so I can spend my time on the right things.' JTBD shifts you from feature thinking to outcome thinking. Best for new product discovery + competitive analysis.",
    tags: ["user-research", "product-sense", "discovery"],
  },
  {
    source: "framework",
    title: "PRD Template (1-pager)",
    content:
      "1. Problem — one sentence, in user's words. 2. Why now — what changed that makes this urgent. 3. Success metric — single number that defines done, with target. 4. Non-goals — explicitly what we're NOT doing. 5. Proposed solution — 3-5 bullets, not designs. 6. Open questions — what we still need to learn. 7. Rollout plan — feature flag, beta cohort, full launch. Keep it 1 page. Longer PRDs hide unanswered questions in volume.",
    tags: ["prd-writing", "documentation", "process"],
  },
  {
    source: "framework",
    title: "North Star Metric",
    content:
      "The single metric that best captures the value your product delivers to customers. It correlates with long-term business success. Example: Airbnb = nights booked, Slack = messages sent in week 1, Spotify = listening minutes. Pitfalls: too vanity (signups), too lagging (revenue), too narrow (one feature's metric). North Star should be measurable weekly, sensitive to product changes, and obvious to every employee.",
    tags: ["metrics-design", "strategy"],
  },
  {
    source: "framework",
    title: "User Interview Script (5-question structure)",
    content:
      "1. Walk me through the last time you [did the relevant task]. 2. What made it hard? 3. What did you try before? 4. What does 'good' look like for you in this task? 5. If I gave you a magic wand, what would change? Never ask 'would you use X'. Always probe past behaviour, not future intent. Record sessions, transcribe, code with a partner to reduce single-rater bias. Aim for 5-8 sessions before drawing patterns.",
    tags: ["user-research", "discovery"],
  },
  // ── SKILL RUBRICS ────────────────────────────────────────────────────
  {
    source: "rubric",
    title: "What 'good' looks like — Product Sense",
    content:
      "EXPOSURE: Can name 3 product frameworks. APPLIED: Can structure a product design answer in CIRCLES / similar without prompting. Picks a clear user, lists 3+ pain points, prioritises with a stated heuristic. SHIPPED: Has built a product feature with measurable activation impact, can explain the user research that shaped it, can defend trade-offs against a senior PM.",
    tags: ["product-sense", "rubric"],
  },
  {
    source: "rubric",
    title: "What 'good' looks like — User Research",
    content:
      "EXPOSURE: Has read books/blogs about user research. APPLIED: Has conducted 5+ user interviews, transcribed and synthesised them, identified at least 2 themes that informed a product decision. SHIPPED: Has run a usability study with 8+ participants on a real product, has documented insights with timestamps and patterns, has changed a feature based on the findings.",
    tags: ["user-research", "rubric"],
  },
  {
    source: "rubric",
    title: "What 'good' looks like — PRD Writing",
    content:
      "EXPOSURE: Can list sections of a PRD. APPLIED: Has written a 1-page PRD for a feature that includes a measurable success metric, explicit non-goals, and named edge cases. SHIPPED: Has written PRDs that engineering and design built without going back for major clarifications. PRD survives implementation review without rewrites. Has examples to share.",
    tags: ["prd-writing", "rubric"],
  },
  // ── APPROVED QUEST EXEMPLARS ─────────────────────────────────────────
  {
    source: "approved-quest",
    title: "Approved exemplar — Write a 1-page PRD for a real feature",
    content:
      "Quest: Pick a feature on an app you use daily that you wish worked better (e.g., Instagram's 'Suggested for you', WhatsApp's status). Write a 1-page PRD using the template: problem, why now, success metric with target, non-goals, 3-5 solution bullets, open questions. Constraint: success metric must be measurable in <2 weeks of shipping. Deliverable: PRD doc + Loom walking through trade-offs. Targets: prd-writing, product-sense, metrics-design. Difficulty: MEDIUM. Time: 90 min. Score impact: 1.2.",
    tags: ["prd-writing", "product-sense", "exemplar"],
  },
  {
    source: "approved-quest",
    title: "Approved exemplar — Run a 5-person user interview",
    content:
      "Quest: Recruit 5 people who match a target user profile for an app you wish you'd built. Run 30-min interviews using the 5-question script (last time → hard parts → alternatives → 'good' definition → magic wand). Transcribe sessions, identify 3 patterns. Deliverable: transcripts (anonymised), pattern doc, 1 'so what' product insight. Targets: user-research. Difficulty: HARD. Time: 4 hours over 1 week. Score impact: 1.5.",
    tags: ["user-research", "exemplar"],
  },
  {
    source: "approved-quest",
    title: "Approved exemplar — RICE prioritise 8 features",
    content:
      "Quest: For an app of your choice, identify 8 features the team might build next quarter. Score each on RICE (Reach × Impact × Confidence ÷ Effort). Provide the data behind each Reach number (no aspirational TAM). Defend top 3 in writing. Targets: prioritisation-frameworks, product-sense. Difficulty: MEDIUM. Time: 60 min. Score impact: 0.9.",
    tags: ["prioritisation-frameworks", "exemplar"],
  },
  {
    source: "approved-quest",
    title: "Approved exemplar — Tear down a real Indian app's onboarding",
    content:
      "Quest: Pick one of Cred, Zerodha Kite, Swiggy, Zepto, or Cult.fit. Sign up fresh (logged out). Screen-record the full onboarding from app open to first transaction or first content. Annotate every screen: what's the goal? what's the friction? what would you cut? Deliverable: a labelled screen-by-screen doc (Figma/Notion) with a 'first 3 changes I'd ship' section. Targets: product-sense, user-research. Difficulty: MEDIUM. Time: 90 min. Score impact: 1.0.",
    tags: ["product-sense", "user-research", "exemplar", "indian-context"],
  },
  {
    source: "approved-quest",
    title: "Approved exemplar — Define a metric for a real product feature",
    content:
      "Quest: Pick a specific feature in a real product you use (WhatsApp Status, Instagram Reels, Swiggy XPress, Spotify Daily Mix, Notion AI). Define the ONE metric that best captures whether the feature is working. Justify the metric with: who would be happy with it going up, who could game it, what counter-metrics you'd watch. Deliverable: 1-page doc with chosen metric + 3 alternative metrics rejected with reasons. Targets: metrics-design, product-sense. Difficulty: MEDIUM. Time: 60 min. Score impact: 1.0.",
    tags: ["metrics-design", "product-sense", "exemplar"],
  },
  {
    source: "approved-quest",
    title: "Approved exemplar — Diagnose a metric drop in a real public dataset",
    content:
      "Quest: Pull the IPL 2024 ball-by-ball data from Kaggle (or RBI's monthly UPI transaction data). Pick one stadium/state and one metric (run rate per over OR avg UPI txn value). Identify the largest drop month-over-month or game-over-game. Form 3 hypotheses for why it dropped, then check each against the data. Deliverable: notebook (Colab) with cells walking through the diagnosis. Targets: data-analysis, metrics-design. Difficulty: HARD. Time: 2.5 hours. Score impact: 1.3.",
    tags: ["data-analysis", "metrics-design", "exemplar", "indian-context"],
  },
  {
    source: "approved-quest",
    title: "Approved exemplar — Deterministic vs probabilistic spec",
    content:
      "Quest: Pick any AI feature in a real product (Swiggy's voice search, Notion AI's summarizer, Sarvam's translation). Write two specs side by side: (1) the old SaaS spec — 'user does X, system returns Y'; (2) the AI rubric — what 'good output' looks like across 100 cases, with quality dimensions (accuracy, brevity, tone, confidence handling). Deliverable: 2-column comparison doc + 'what breaks if you spec this like a SaaS feature' paragraph. Targets: product-sense, metrics-design. Difficulty: MEDIUM. Time: 60 min. Score impact: 1.0.",
    tags: ["product-sense", "metrics-design", "exemplar", "ai-pm"],
  },
  {
    source: "approved-quest",
    title: "Approved exemplar — Cost map at p50 and p95",
    content:
      "Quest: Pick a real AI feature in an Indian product (Swiggy Sarvam voice ordering, Cred's AI assistant, Bolna phone agent). Estimate: tokens per call, calls per user per day, cost at Llama-3.1-70B vs Claude Sonnet vs Llama-3.1-8B. Compute monthly cost at p50 (median user) AND p95 (heavy user). Decide: usage cap, usage-based pricing, or hard ceiling? Deliverable: 1-page cost map with numbers + pricing decision. Targets: metrics-design, product-sense. Difficulty: MEDIUM. Time: 75 min. Score impact: 1.1.",
    tags: ["metrics-design", "product-sense", "exemplar", "ai-pm"],
  },
  {
    source: "approved-quest",
    title: "Approved exemplar — Failure post-mortem + guardrail spec",
    content:
      "Quest: Pick a real 2024-2026 AI incident: Air Canada chatbot inventing refund policy, DPD chatbot abused by a customer, NYC MyCity bot giving wrong benefits advice, Cursor system-prompt leak. Write a 400-word PM post-mortem: what broke, what PM should have shipped to prevent it, recovery cost. Then write the guardrail spec for a parallel feature in an Indian product (e.g., Zepto's customer-service bot, Paytm's claim auto-routing). Targets: product-sense, prd-writing. Difficulty: HARD. Time: 2 hours. Score impact: 1.4.",
    tags: ["product-sense", "prd-writing", "exemplar", "ai-pm"],
  },
  {
    source: "approved-quest",
    title: "Approved exemplar — Structured metric diagnosis",
    content:
      "Quest: Run the structured diagnosis on a real Indian scenario. Pick one: 'Swiggy order-to-delivery jumped 26m → 38m last quarter' OR 'Paytm transactions dropped 50% post payments-bank shutdown' OR 'Cred app rating fell from 4.6 to 4.2 in 3 months'. Output: (1) segment by geography/device/cohort/time-of-day; (2) top 5 hypotheses ranked by plausibility; (3) what data you'd pull first and why; (4) THE dealbreaker hypothesis — the one that if true changes the entire roadmap. Targets: data-analysis, product-sense, metrics-design. Difficulty: HARD. Time: 2 hours. Score impact: 1.5.",
    tags: ["data-analysis", "product-sense", "metrics-design", "exemplar"],
  },
  {
    source: "approved-quest",
    title: "Approved exemplar — Skeletal eval rubric + 20-sample golden set",
    content:
      "Quest: Pick one AI feature in an Indian product (Sarvam translation, Bolna voice agent, Zomato's review summary). Define 4-6 quality dimensions with 1-5 scores (accuracy, Hinglish handling, hallucination, latency, recovery from misunderstanding, tone). Write 20 sample inputs + expected outputs covering edge cases: low-confidence inputs, Hinglish, ambiguous intent, failure recovery. Deliverable: rubric doc + JSON golden set. Targets: metrics-design, product-sense. Difficulty: HARD. Time: 2.5 hours. Score impact: 1.4.",
    tags: ["metrics-design", "product-sense", "exemplar", "ai-pm"],
  },
  {
    source: "approved-quest",
    title: "Approved exemplar — CPO-grade strategy memo",
    content:
      "Quest: Write a 5-page AI strategy memo for a real Indian product opportunity (voice-first agriculture advisory for farmers, AI-powered claim adjudication for Star Health, regional-language tutor for Aakash). Structure: (1) the User — specific persona, language, device, pain; (2) the Wedge — which vertical first, why this not that; (3) the Insight — what's broken that AI uniquely fixes; (4) AI where it belongs vs AI where it doesn't; (5) Build vs buy vs partner with reasoning. No generic frameworks. Every claim tied to a real competitor or market number. Pass/fail: does an actual CPO believe you could run this division? Targets: product-sense, prd-writing. Difficulty: HARD. Time: 4 hours. Score impact: 1.5.",
    tags: ["product-sense", "prd-writing", "exemplar"],
  },
  {
    source: "approved-quest",
    title: "Approved exemplar — Onboarding tear-down of an Indian app",
    content:
      "Quest: Pick one — Cred, Zerodha Kite, Swiggy, Zepto, Cult.fit, Razorpay (signing up as a merchant). Sign up fresh from logged-out state. Screen-record full onboarding from app-open to first transaction/content. Annotate every screen: goal? friction? what would you cut? Deliverable: labelled screen-by-screen doc (Figma/Notion) with 'first 3 changes I'd ship + why' section. Targets: product-sense, user-research. Difficulty: MEDIUM. Time: 90 min. Score impact: 1.0.",
    tags: ["product-sense", "user-research", "exemplar", "indian-context"],
  },
  {
    source: "approved-quest",
    title: "Approved exemplar — One metric for one real feature",
    content:
      "Quest: Pick a specific feature in a real product (WhatsApp Status, Instagram Reels, Swiggy XPress, Spotify Daily Mix, Notion AI, Zomato's photo upload). Define THE ONE metric that best captures whether the feature is working. Justify: who would be happy with it going up, who could game it, what counter-metrics you'd watch. Reject 3 alternative metrics with reasons. Deliverable: 1-page doc. Targets: metrics-design, product-sense. Difficulty: MEDIUM. Time: 60 min. Score impact: 1.0.",
    tags: ["metrics-design", "product-sense", "exemplar"],
  },
  {
    source: "framework",
    title: "Voice / phrasing tics — the Sunstone mentor voice",
    content:
      "Quests sound like a hands-on Indian PM mentor, not a textbook. Phrasing patterns to use repeatedly: 'Pick a real X, not hypothetical.' 'Anchor in actual data — p50 and p95, not averages.' 'Senior PM wins here; APM fails here.' 'What's the dealbreaker?' 'Pass / fail — does an actual CPO believe this?' 'Don't list implications without naming the trap and the fix.' Numbers are always concrete (₹25-40L band, 2-3x more expensive, +10%/-10% trade-off). Words to avoid: 'hypothetical', 'imaginary', 'theoretical', 'in general', 'best practices'.",
    tags: ["voice", "style", "phrasing"],
  },
  {
    source: "framework",
    title: "Question style — the 4-category PM interview format",
    content:
      "Interview questions in our 500-bank fall in 4 buckets. Quests should mirror these shapes. (1) ESTIMATION: 'Estimate Swiggy orders per hour in India.' / 'Estimate daily WhatsApp messages.' / 'How many 1-ton trucks for pan-India 24h grocery?' (2) PROBLEM SOLVING: 'Paytm transactions dropped 50% — diagnose.' / 'Canva paid subscribers in India declining — what's wrong?' / 'Hyperlocal grocery sees high returns on rice — hypotheses + solve.' (3) PRODUCT DESIGN: 'Design digital payments for rural India.' / 'Design a referral system for a grocery app.' (4) DATA & METRICS: 'You're CPO of Swiggy — top 3 metrics.' / 'A/B test shows +10% Stories but -10% overall — what data to make the trade-off?' Quests should be one of these formats, tied to a real Indian product, not generic.",
    tags: ["question-style", "interview", "format"],
  },
  // ── RECRUITER SIGNAL ────────────────────────────────────────────────
  {
    source: "recruiter-signal",
    title: "What PM recruiters at consumer tech screen for",
    content:
      "Resume screen: did the candidate ship something measurable? Phone screen: can they pick a problem and frame it without rambling? Product design round: do they use a framework (CIRCLES/JTBD), identify a real user, and pick a metric? Analytical round: can they back-of-envelope estimate, define metrics, debug a drop in a number? Behavioural: do they show they shipped against pushback, did they recover from a wrong call? Top filters: structured thinking, user empathy, metrics literacy.",
    tags: ["recruiter", "interview", "career"],
  },
  {
    source: "recruiter-signal",
    title: "What B2B SaaS PM hiring looks for",
    content:
      "Specifically asks: have you talked to enterprise buyers? Do you understand procurement cycles? Can you write an ROI case study? Do you have basic SQL to query Salesforce/Mixpanel? Have you done sales calls? B2B PM weights stakeholder communication and metrics-design higher; consumer PM weights user-research and product-sense higher.",
    tags: ["recruiter", "b2b", "career"],
  },
];

async function main() {
  // Wipe existing PM corpus, then re-seed (idempotent for V1)
  await db.ragChunk.deleteMany({ where: { roleSlug: ROLE } });
  for (const chunk of CHUNKS) {
    await db.ragChunk.create({
      data: { roleSlug: ROLE, ...chunk },
    });
    console.log(`✓ [${chunk.source}] ${chunk.title}`);
  }
  const count = await db.ragChunk.count({ where: { roleSlug: ROLE } });
  console.log(`\n${count} chunks seeded for ${ROLE}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
