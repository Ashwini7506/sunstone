# Recruiter PRD — Sunstone's Credibility Layer in Existing Recruiter Funnels

## Objective

**To make Sunstone's per-job Score and evidence layer a trusted credential that recruiters use to evaluate Sunstone students in their existing hiring funnels — without forcing the recruiter to change their hiring tools, processes, or workflows.**

Students apply to jobs through the recruiter's normal channels (Google Forms, ATS, careers page, LinkedIn). Sunstone's job is to ensure those applications carry a credible Score, verified evidence, and a tailored resume — so a Sunstone student outperforms an open-market applicant in any recruiter's funnel.

---

## Problem

### Three people we're building for

**Megha — Talent Acquisition Manager, mid-large tech company.** Receives thousands of resumes per role; her first-screen accuracy is under 30%, and she has no fast way to distinguish quality from keyword-stuffing. She doesn't want a new hiring tool — she wants better signal on the applications she already gets.

**Arjun — Hiring Manager, Series A startup.** Hires through referrals because resumes mislead him. Would love a third-party credential that means "this candidate has actually shipped work that maps to this role" — but won't sign up to a new product to find candidates.

**Deepika — Campus Recruitment Coordinator, Big 4 / consulting.** Visits 30+ campuses a year. Receives candidate lists from each placement office. Would value a verified Score she can see alongside each candidate's resume — but isn't going to log into a new system to look them up one by one.

### What this product must do

- Make the per-job Score a **public credential** that travels with the student into any recruiter's funnel — visible on the student's tailored resume, on LinkedIn, on the candidate's email signature, anywhere the student wants to show it
- Provide an **optional recruiter lookup tool** for recruiters who want to manually verify or explore any Sunstone student's Score + evidence
- Push **Score + evidence enrichment into recruiter ATSes** so when a Sunstone student lands in their pipeline, the recruiter sees the augmented profile inside their existing tool
- Capture **placement outcomes** from recruiters (with or without their active participation) so Sunstone's Score keeps recalibrating
- Audit the **Score formula itself for fairness** — most bias-prevention work is internal to Sunstone, not at the recruiter surface

### What this product is NOT

- Not a recruiter-facing hiring workflow — recruiters keep using their own ATS, Google Forms, careers pages
- Not a job board — students don't apply through Sunstone, they apply through recruiter channels
- Not a recruiter sign-up funnel — the recruiter never has to onboard for Sunstone students to benefit

---

## Hypothesis

**If Sunstone's per-job Score becomes a trusted public credential — visible wherever a student applies — Sunstone students will convert better in any recruiter's hiring funnel, recruiters will start preferring Sunstone applicants over open-market resumes, and Sunstone's brand strengthens without needing any recruiter to onboard onto our product.**

### What we are trying to achieve

- **Sunstone students convert at 2-3x the open-market baseline** in any recruiter's resume-to-interview funnel — because their resumes carry a credible per-job Score and verified evidence
- **Recruiters who do engage with Sunstone (via the lookup tool or ATS enrichment) report higher hiring confidence** — measurable via the feedback we capture
- **30%+ of large recruiters' Sunstone-applicant hires happen via ATS-enriched profiles** within 18 months — i.e., the enrichment layer becomes a real workflow signal, not an ignored badge
- **Outcome capture rate >70%** — Sunstone learns what actually happened to every applying student, even when the recruiter never logs in
- **Score-fairness audit passes legal review** quarterly — bias issues caught and fixed at the formula level, not at the per-recruiter level

---

## Features (Engineering Spec)

### R1 — Sunstone Verified Credential

- *What it does:* The per-job Score becomes a public, shareable credential that travels with the student. Visible on tailored resumes, LinkedIn badges, email signatures, public profile pages.
- *Inputs:* Student's per-job Employment Readiness Score (from Sunstone-internal Employability Pipeline), portfolio evidence summary, role-fit sub-score.
- *Outputs:* A signed, verifiable credential object (URL + QR code + LinkedIn integration). Any recruiter clicking the credential lands on a public verification page showing the Score and underlying evidence.
- *Behaviour:* Auto-attached to every tailored resume the student generates. Public verification page shows Score + 3-5 top evidence items + skills tagged. Anti-tampering through digital signature.
- *UX surface:* On the student's resume (Student PRD M2). On the public verification page (Recruiter PRD, web-only).
- *Edge cases:* Student withdraws consent → public verification page goes to a "credential no longer active" state; recruiter knows the candidate exists but cannot see Score.

### R2 — Recruiter Lookup Tool

- *What it does:* Optional web tool where any recruiter can look up a Sunstone student's per-job Score and verified evidence — without signup, without integration.
- *Inputs:* Search by student name, college, or Sunstone Verified Credential link.
- *Outputs:* Student profile view showing Score (for the recruiter's role if specified), evidence panel, tailored resume, application history (if any).
- *Behaviour:* No-signup access for verification of a credential URL; signup required to save searches or look up students without their credential link. Consent enforced — if student hasn't consented to recruiter visibility, lookup returns a "candidate exists, profile is private" placeholder.
- *UX surface:* Web (recruiter.sunstone.in/lookup). Designed for fast, single-candidate verification, not for browsing.
- *Edge cases:* Anonymous lookup of a credential URL → public profile data only; signup lookup unlocks tailored resume + role-fit per recruiter's role context.

### R3 — ATS Enrichment Layer

- *What it does:* When a Sunstone student lands in a recruiter's ATS (via the recruiter's normal application flow), Sunstone enriches the candidate profile in the recruiter's ATS with the Score, evidence summary, and tailored-resume link.
- *Inputs:* Recruiter's ATS data (candidate email or unique ID), Sunstone-side student profile match.
- *Outputs:* Augmented candidate record in the recruiter's ATS — Score badge, evidence summary, link to Sunstone verification page.
- *Behaviour:* Pre-built integrations for top 5 ATSes (Workday, Greenhouse, Naukri Recruiter, Lever, Zoho Recruit). Recruiter's admin sets up the integration once; thereafter every Sunstone applicant in their ATS is auto-enriched. Webhook flow back when recruiter takes action (interview, offer, reject) for outcome capture.
- *UX surface:* Inside the recruiter's existing ATS — Sunstone doesn't render any UI of its own here.
- *Edge cases:* Candidate's email doesn't match a Sunstone student → no enrichment, recruiter sees the standard ATS profile. No false matches.
- *Eval + acceptance criteria:*

| Criterion | Threshold | Method | Acceptance Gate |
|---|---|---|---|
| Match accuracy (Sunstone student correctly identified in recruiter ATS) | ≥ 99% | Sample audit on production data | Below → block enrichment, manual reconciliation |
| Enrichment latency (ATS event → enriched record) | < 60 sec | Production monitoring | Above → degraded mode, queue + retry |
| Webhook delivery reliability | ≥ 99.5% | Webhook reliability monitoring | Below → recruiter sync health alert |
| Consent enforcement | 100% | Synthetic adversarial tests on candidates with withdrawn consent | Any leak → block integration |

### R4 — Outcome Capture

- *What it does:* Captures placement outcomes (offer / no offer / accepted / declined / salary) from every recruiter funnel a Sunstone student passes through — regardless of whether the recruiter actively engages with Sunstone.
- *Inputs:* Three sources cross-checked: (1) ATS webhook events from integrated recruiters (R3); (2) student self-reports (from Student PRD Recruiter Relationship Manager); (3) coordinator submissions (from Sunstone PRD F7 Outcome Recording Workflow).
- *Outputs:* Verified outcome record per student per role, feeding back into the Employability Pipeline (Sunstone PRD F4) for Score recalibration.
- *Behaviour:* Multi-source verification — outcomes are recorded as verified when at least 2 sources agree, quarantined when conflicting, marked tentative when only 1 source. No Score recalibration on tentative or quarantined outcomes.
- *UX surface:* None directly — outputs flow into Sunstone-internal F4 / F7 surfaces.
- *Edge cases:* Recruiter not integrated, student doesn't self-report, coordinator misses it → outcome marked "unknown"; Sunstone-side coordinator (Priya) flagged to follow up manually.

---

## Engineering Prioritization (MoSCoW)

Effort scale: S (1-2 wks), M (3-6 wks), L (6-12 wks). Impact scale: Low / Med / High / Critical.

### MUST HAVE — release blockers

| Feature | Effort | Impact | Reasoning |
|---|---|---|---|
| R1 Sunstone Verified Credential | M | Critical | The public credential that makes the whole recruiter-side thesis work. Students need this to carry into any recruiter funnel. |
| R4 Outcome Capture | M | Critical | Without verified outcomes, the Score never recalibrates and the system stays stuck on V1 assumptions. |

### SHOULD HAVE — ship if scope permits

| Feature | Effort | Impact | Reasoning |
|---|---|---|---|
| R2 Recruiter Lookup Tool | M | High | Big lever for recruiter engagement, but the Verified Credential (R1) covers 80% of the value without it. Ship if engineering bandwidth holds. |
| R3 ATS Enrichment Layer (Workday only for V1) | L | High | One ATS integration unlocks significant recruiter-side value. Top 4 others in V1.x. |

### COULD HAVE — defer without core value loss

| Feature | Effort | Impact | Reasoning |
|---|---|---|---|
| LinkedIn badge integration for R1 | S | Med | Nice-to-have credential surface. Sunstone-controlled web verification page is the must-have; LinkedIn is a multiplier. |

### WON'T HAVE (this version)

- Recruiter onboarding funnel with role posting (we are not a hiring tool)
- Recruiter dashboard with shortlists, candidate pipeline, filtering (we are not their hiring workflow)
- Smart Matching engine that ranks students for a recruiter's role (that lives in the Student PRD as opportunity matching for students)
- Multi-recruiter collaboration tools

### Highest-leverage build calls

- **Critical path:** R1 (Credential) → R4 (Outcome Capture). The Credential is the recruiter-side proof; Outcome Capture closes the loop.
- **Biggest risk:** R3 ATS Enrichment depends on ATS partnerships. Worth pursuing top-1 in V1 but don't gate launch on it.
- **Most deferrable:** LinkedIn integration. Sunstone's own credential URL works; LinkedIn is amplification.

---

## QA Prioritization (MoSCoW)

### MUST QA — release blockers

| Area | Risk | Coverage Cost | What must be tested |
|---|---|---|---|
| R1 Credential signing + verification | Critical | High | Anti-tampering robust; public verification page always shows accurate Score; revocation works when student withdraws consent |
| R1 Consent enforcement | Critical | High | Withdrawn-consent credentials block public verification cleanly; no PII leak through credential URL |
| R3 ATS Enrichment match accuracy | Critical | High | No false-match enrichment (one recruiter's candidate getting another student's Sunstone profile); 99%+ match correctness |
| R4 Outcome verification | Critical | High | Multi-source agreement before recording; quarantine flow for conflicts; no Score recalibration on tentative outcomes |
| DPDP / Student PII security via recruiter surfaces | Critical | High | Every recruiter access path respects consent state; credential URL never leaks more than the student authorised |

### SHOULD QA — ship if practical

| Area | Risk | Coverage Cost | What should be tested |
|---|---|---|---|
| R2 Lookup Tool correctness | High | Med | Returns correct student profile; consent state shown accurately; anonymous lookup limited correctly |
| R3 Webhook reliability | High | Med | Outcome events flow back from ATS reliably; failed deliveries retried; recruiter sees sync health |

### COULD QA — diminishing returns

| Area | Risk | Coverage Cost | What could be tested |
|---|---|---|---|
| Cross-browser compatibility for public verification page | Low | Med | Top-3 browsers + mobile baseline |
| LinkedIn badge edge cases | Low | Low | Defer to V1.x |

### WON'T QA (this version)

- Mobile native app (no mobile-native surface in V1)
- Full WCAG audit (AA baseline only)
- Internationalisation (English-only V1)

### Highest-leverage QA bets

- **R1 Credential signing** — a forged Sunstone credential destroys the trust thesis. Anti-tampering must be airtight.
- **R3 Match accuracy** — one false match in a recruiter's ATS (enriching wrong candidate) destroys the integration's credibility.
- **R4 Outcome verification** — corrupted outcomes silently break Score calibration. Multi-source verification gate is non-negotiable.

---

## Events We Need to Track

### Credential (R1)

| Event | Fired when | Key properties | Why |
|---|---|---|---|
| `credential_issued` | New per-job Score issued for a student | student_id, role_id, score, credential_url | Credential issuance rate |
| `credential_viewed` | Anyone opens the public verification page | credential_id, view_source (resume / linkedin / email / ats / direct) | Recruiter engagement signal |
| `credential_revoked` | Student withdraws consent on a credential | credential_id, student_id | Compliance event |
| `credential_tampering_attempt` | Verification fails on signature | credential_id, attempt_metadata | Security signal |

### Lookup Tool (R2)

| Event | Fired when | Key properties | Why |
|---|---|---|---|
| `lookup_search_performed` | Recruiter searches for a student | searcher_id (or anonymous), search_method (credential_url / name / college) | Usage signal |
| `lookup_profile_viewed` | Recruiter opens a student profile | student_id, recruiter_id, fields_viewed | Engagement depth |
| `lookup_account_signup` | Recruiter signs up for full access | recruiter_id, company_id | Adoption signal |

### ATS Enrichment (R3)

| Event | Fired when | Key properties | Why |
|---|---|---|---|
| `ats_integration_connected` | Recruiter sets up ATS connection | recruiter_id, ats_provider | Integration adoption |
| `ats_candidate_enriched` | Sunstone student matched + enriched in recruiter ATS | student_id, recruiter_id, ats_provider | Enrichment rate |
| `ats_enrichment_match_failed` | Possible Sunstone student but no confident match | candidate_email_hash, ats_provider | Match-quality signal |
| `ats_outcome_webhook_received` | Recruiter ATS pushes outcome back | student_id, recruiter_id, outcome | Outcome capture via integration |
| `ats_sync_failed` | Push or webhook fails | recruiter_id, ats_provider, failure_reason | Reliability signal |

### Outcome Capture (R4)

| Event | Fired when | Key properties | Why |
|---|---|---|---|
| `outcome_source_received` | Any source reports an outcome | source (ats / student / coordinator), student_id, role_id, outcome | Multi-source inflow |
| `outcome_verified` | Two or more sources agree | outcome_id, agreeing_sources | Score recalibration gate |
| `outcome_tentative` | Only one source reports | outcome_id, lone_source | Quarantine state |
| `outcome_quarantined` | Sources conflict | outcome_id, conflicting_sources | Manual review queue |
| `outcome_resolved` | Quarantine resolved | outcome_id, resolution, resolved_by | Resolution time tracking |

### DPDP + consent

| Event | Fired when | Key properties | Why |
|---|---|---|---|
| `recruiter_pii_access_logged` | Any recruiter access path touches PII | recruiter_id (or anonymous), student_id, fields_accessed | Compliance audit |
| `consent_violation_blocked` | Access attempted beyond consent state | access_path, student_id, attempted_field | Critical compliance event |

---

## Design Specs

A brief for Figma wireframes. Web-only, lightweight surface.

### Design philosophy

The recruiter surface should feel like a credential bureau, not a hiring tool. Recruiters land here to **verify** a student, not to discover one. The product is calm, professional, fast — like checking a credit score, not browsing a job board.

If we got it right, Megha would describe it as *"the badge I trust on a resume."* Arjun would describe it as *"the only candidate signal I bother verifying."* Deepika would describe it as *"the score I see next to every Sunstone candidate in our ATS."*

### First principles

1. **The credential is the product.** Most recruiter-product interactions happen via the public verification page reached from a credential URL on a student's resume. No login required.
2. **Recruiter signup is optional.** Recruiters can verify any credential URL anonymously; signup unlocks saved searches, lookup-by-name, and ATS integration setup.
3. **No browsing surfaces.** No "discover Sunstone students" experience. Recruiters arrive with a specific student in mind (their applicant) and verify.
4. **ATS-native enrichment is invisible.** The recruiter never leaves their ATS. Sunstone enriches; recruiter consumes.
5. **Public verification page is the brand artifact.** It is the most-viewed Sunstone surface by external recruiters. Designed accordingly.

### Voice and tone

- **Credential-bureau formal.** *"This Score certifies that the candidate has met the following criteria…"* — official, not friendly.
- **Compact.** Two paragraphs max on the public verification page.
- **Professional.** No emojis. No exclamations. Recruiter is here for serious work.

### Visual system (conceptual)

- **Typography:** Slightly heavier than the Student PRD — feels credential-grade. Inter or equivalent humanist sans.
- **Colour:** Neutral foundation with one verified-credential accent (a deep, trustworthy hue). Single warning colour for revoked or expired credentials.
- **Spacing:** Generous on the verification page (one purpose per scroll). Dense on the Lookup Tool (used at speed).
- **Iconography:** Minimal. Verified badge is the dominant visual element.
- **Motion:** None on the verification page. The page should feel as static as a printed certificate.

### Key screens

**Public Verification Page (R1)**
- Top: Sunstone Verified seal + student name + college + role
- Middle: Score with context — *"Top X% for [role] at [college tier]"*
- Below: 3-5 evidence highlights (peer-verified, time-stamped)
- Bottom: link to tailored resume + verification metadata (issued date, valid through)
- No login, no friction.

**Recruiter Lookup Tool (R2)**
- Simple search bar: paste credential URL or search by student name/college
- Result: student profile in a verification-page-style format + filters for the recruiter's role context (if they're signed in)
- Sign-up CTA for saved searches and ATS integration.

**ATS Settings (R3 — minimal Sunstone-side surface)**
- One-page setup per ATS provider
- OAuth flow → confirm field mapping → activate
- Sync health badge afterwards

**No recruiter dashboard. No shortlist view. No candidate pipeline.** Those don't exist in this surface — they live in the recruiter's own ATS.

### Components inventory

Verified credential seal · Score display (large, with context) · Evidence highlight tile · Tailored resume link · Search bar · Lookup result card · ATS provider tile · Sync health badge.

### State and edge-case principles

- **Revoked credential** — verification page goes to a clear "credential no longer active" state with no PII.
- **Withdrawn consent on lookup** — "candidate exists but profile is private."
- **ATS sync delayed** — visible status in the recruiter's ATS settings page.

### Platform notes

- Web-only. No mobile native app for V1.
- Public verification page must work on every modern browser and on mobile web (recruiters often verify on phone).
- Dark mode supported.
- Accessibility: WCAG AA. The verification page is consumed by external auditors and recruiters — accessibility is non-negotiable.

### Starting points for Figma

Start with **the Public Verification Page (R1)** — the highest-viewed external Sunstone surface. It locks the brand and visual system for everything else recruiter-facing.

---

## Assumptions

### About the recruiter

- **Recruiters will trust the Sunstone Credential after seeing it work a few times.** If their first 2-3 Sunstone applicants outperform their open-market baseline, they start engaging with the verification page.
- **Recruiters do not need to onboard for the system to deliver value.** The credential and tailored resume travel into their existing funnel regardless of whether they sign up.
- **A fraction of recruiters will set up ATS integrations.** Even at 10-15% adoption, enrichment delivers meaningful workflow value at scale.

### About the credential

- **The public verification page can be accessed by anyone with the credential URL.** Privacy is enforced at the consent level (student-controlled), not at the access level.
- **Sunstone Credential is anti-tamper-proof through signing.** Forged credentials fail verification deterministically.
- **Credentials remain valid as long as the student's underlying portfolio supports the Score.** When the Score changes (student does more work), a new credential is issued; old ones expire.

### About outcome capture

- **At least 2 of 3 sources (ATS, student, coordinator) will report on most outcomes.** If only 1 source reports for most outcomes, the verification gate fails and Score recalibration stalls.
- **ATS partnerships will land within V1 timeline for at least one provider (Workday or Naukri Recruiter).** Otherwise R3 is V1.x.

### About the market

- **Recruiters will not block Sunstone-tagged resumes.** Some hiring teams might initially reject "augmented" resumes; we assume this is a temporary friction that fades as Sunstone students prove out.
- **Score becomes recognisable enough within 12 months that recruiters seek it.** If Sunstone students apply at low volume initially, the credential brand-building phase is longer.

---

## Trade-offs

The deliberate calls we made for the recruiter-facing layer.

1. **Credential-as-credential over recruiter-hiring-tool** — picked making the Score a public credential that travels with the student into any recruiter funnel, instead of building a recruiter-side hiring workflow. We get massive distribution reach with no recruiter onboarding required; we lose the ability to control how the recruiter consumes the signal.

2. **ATS enrichment over standalone recruiter dashboard** — picked pushing Score + evidence into the recruiter's existing ATS instead of building a Sunstone-side hiring console. We get adoption ease and zero workflow disruption; we depend on each ATS partner's API stability and inherit their UX limitations.

3. **Optional recruiter signup over mandatory** — picked anonymous verification + optional signup over a gated product. We get permissionless brand exposure; we get less direct telemetry on which recruiters are valuing the credential.

4. **Multi-source outcome verification over single-source reliance** — picked requiring 2+ sources to agree before recording an outcome, instead of trusting whichever source reports first. We get clean Score recalibration; we accept that some outcomes stay "unknown" when sources don't align.

5. **Score-as-public over Score-as-private** — picked making the per-job Score public via credential URL instead of locking it behind a recruiter login. We get the credential to function as a recognisable signal at scale; we accept that any party with the URL can verify, not just the recruiter the student applied to.

6. **Internal fairness audit over per-recruiter shortlist audit** — picked auditing the Score formula itself (Sunstone-internal) for bias instead of running a per-shortlist guardrail (since there are no shortlists). We get one strong audit gate at the source; we lose the ability to catch context-specific bias that emerges at recruiter-level use.

7. **Web-only, no mobile app** — picked desktop and mobile web only, no native recruiter app. Recruiters verify on whatever device they're already using when they see a resume; building a native app adds cost without proportional value.

8. **No browsing experience** — picked verify-only over browse-and-discover. Recruiters do not get to roam Sunstone's student database. We protect students from being shopped around; we lose any "Sunstone is a talent pool" positioning.

9. **Cold credential adoption over enterprise sales-led recruiter funnel** — picked making the credential work without sales touch. Sunstone wins by the credential being valuable on its own, not by selling it. We get bottom-up adoption; we accept slower enterprise penetration in V1.
