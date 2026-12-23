# Hevy Labs · Ten-app delivery roadmap

**Plan date · December 23, 2026. All schedule dates use Pacific time.** The proposed build starts December 24. January dates are in 2027. No app has been built, registered, deployed, approved or submitted as part of this planning work.

## Release decision

One builder owns engineering, visual design, tests, deployment preparation, documentation, screenshots and draft applications. Build six independent entries covering every category before spending the last 40 feature hours on additional entries. Share code and operations. Every app has its own URL, consent, result, identity, release version and application. Never direct a judge through a launcher or make them install another entry.

- **Public cutoff** — January 16 at 23:59 PST, equivalent to January 17 at 07:59 UTC. Aim to finish any remaining authorized filings January 14 at 17:00 PST, leaving nearly 55 hours. Judges consider entries as submitted.
- **Review** — Request integration review as each working candidate qualifies and the owner authorizes the external request. Hevy quotes 5–7 days, without guaranteeing turnaround. December 27 to January 8 are packet targets, not promises of approval. January 8 plus seven days is January 15, already after the internal target. A single clarification can overrun that margin.
- **Judge access** — Hevy advertises testing for up to ten connected accounts per development app and review before general release. Reserve testing capacity for judges. Verify the review path and whether an entry can be evaluated while approval is pending. Keep review, contest intake and permission to go public separate. Do not assume public approval is mandatory for a testable entry, or that a pending review guarantees eligibility.
- **Community Choice** — Prioritize Gym Court for early review. Public rollout requires clearance and permission. Count closes January 19 at 23:59 PST. Keep releases accessible through judging and the January 20 announcement, and through any outstanding verification. No automatic shutdown or public promotion.
- **Eligibility** — The organizer’s reply and portal support ten OAuth apps including rejected apps. The public rules still mention one. Check unused capacity and save the written clarification. The reply does not explicitly settle multiple submissions in one main category. Establish that before using the four extra slots. If only one is allowed per category, ship the first six. Do not create throwaway portal clients or alternate accounts.

## Feasibility and capacity

The estimates are aggressive planning caps for focused web applications. They assume access and approvals arrive when needed, fixture-driven development, no bespoke native apps, a single design system and no parallel assistants. They are not measurements of Codex throughput or scheduled work. A date in this plan does not start or resume a session.

| Allocation | Focus hours | Deliverable |
|---|---:|---|
| Shared platform | 18 | Initial deploy, OAuth, fixtures, test and capture harness |
| Red Pen feasibility check | 4 | Model and safe-write decision before full build |
| First six products | 66 | One release candidate and portal packet per main category |
| Remaining four products | 40 | Second and third entries only where permitted |
| Portfolio-wide release checks | 40 | Regression, submission packs, review feedback and fixes |
| **Planned total through Jan 13** | **168** | **21 consecutive eight-hour equivalents** |

Product budgets include design, implementation, focused tests, a deployment check and the first packet. Portfolio QA repeats the critical paths independently. The work is capacity-constrained even before holidays. There is no feature slack before January 8. The 168-hour estimate excludes external waiting, owner attestations and January 14 filing time.

| Effective capacity | Plausible outcome with the same quality bar |
|---|---|
| 8 focused hours per day | 128 hours through Jan 8. All ten can reach review if estimates hold. Then 40 hours for release checks. |
| 6 hours per day | 96 hours through Jan 8 and 126 through Jan 13. Protect the six plus 30 hours of QA. Add Proofreader only if 6 hours remain and its review path works. |
| 4 hours per day | 64 hours through Jan 8 and 84 through Jan 13. Protect Gym Court, Rep Atlas, Pit Stop, Gravity Ledger and The Missing Increment with 18 hours of QA. Red Pen is at risk. |
| 25% feature overrun at full capacity | Ten need 160 build hours before QA. Six need 110. Fit Proofreader and defer further extras unless time is recovered. |

**Decision rule** — Re-estimate from actual completed hours after the first live app, on December 31 and January 3. Protect real OAuth, safe writes, eligibility, evidence, original design and test coverage. Cut extras in reverse build order, starting with The Moving Split, then LocoLift, First Dibs and Routine Proofreader. If an app is blocked by a provider, skip ahead to the next independent candidate. Preserve the blocked scope in the schedule until the next checkpoint. Never submit a mock-only prototype.

## Single-builder calendar

Dates are target completion windows, assuming the capacity above. For each candidate, freeze its portal description, check scopes and privacy and prepare review as soon as its core journey works. Final contest filing is a separate action.

| PST | Allocation | Exit condition |
|---|---|---|
| Dec 24 | Foundation · 8h | Start the monorepo, CI and synthetic fixtures. Validate today’s rules, unused app slots, repeated categories, hosting access and approval route. Choose permanent hostnames. |
| Dec 25 | Foundation · 8h | Implement OAuth, session isolation, paged API, security and the first staging deploy. Test denial, expiry, refresh race, 429 and disconnect against a simulator. |
| Dec 26 | Foundation · 2h + Gym Court · 6h | Prove the first live callback and read if authorized. Build reusable privacy, sample and screenshot flows. Author evidence rules and the courtroom. |
| Dec 27 | Gym Court · 4h + Red Pen risk check · 4h | Finish the first release candidate and packet. Test the model, supported fields, safe copy route and provider terms before locking Red Pen permissions. |
| Dec 28 | Rep Atlas · 8h | Build the canonical set index, period filters, frontier engine and point inspection. |
| Dec 29 | Rep Atlas · 4h + Pit Stop · 4h | Finish the interactive chart and packet. Start rack enumeration and the small exhaustive oracle. |
| Dec 30 | Pit Stop · 8h | Finish sequence optimization, infeasible states, mobile loading view and packet. |
| Dec 31 | Gravity Ledger · 8h | Build the movement filter, manual mass comparison and unit checks. Complete packet. |
| Jan 1 | The Missing Increment · 6h + Red Pen · 2h | Finish increment analysis and packet. Freeze the agent’s intent schema, recipient disclosures and allowed operations. |
| Jan 2 | Red Pen · 8h | Implement constrained inference, deterministic routine transformations, source citations and the review screen. |
| Jan 3 | Red Pen · 8h | Verify safe copy creation, partial recovery, actual model and rollback path. Finish sixth category packet. |
| Jan 4 | Routine Proofreader · 6h + First Dibs · 2h | Reuse routine validation. Finish clean and faulty cases and packet. Define eligible order matches. |
| Jan 5 | First Dibs · 8h | Check pairing and uncertainty, generate the four-session experiment and packet. |
| Jan 6 | LocoLift · 8h | Implement private gym profiles, editable assignment, machine-specific history and account separation. |
| Jan 7 | LocoLift · 6h + The Moving Split · 2h | Complete gym switching, preview and packet. Freeze the cycle reconciliation fixtures. |
| Jan 8 | The Moving Split · 8h | Finish the two views, manual corrections, partial cycles and tenth packet. Freeze features. |
| Jan 9 | Regression · 8h | Run all ten clean-account journeys and contract tests on release builds. Recheck narrow scopes, real callbacks, disconnect and sparse histories. |
| Jan 10 | Device testing · 8h | Check touch and keyboard, narrow screens, desktop, reduced motion, table fallbacks, chart labels, print and export. Fix severe failures. |
| Jan 11 | Operational tests · 8h | Exercise throttling and stale writes, verify cost caps, deletion, retention, secret scanning, incident contacts, backups and release rollback. |
| Jan 12 | Review responses · 8h | Handle Hevy feedback. Rebuild affected apps, rerun shared tests, regenerate screenshots and compare public pages with declared data flows. |
| Jan 13 | Final packaging · 8h | Lock tested release identifiers. Validate all 30 images, 10 public client IDs, URLs, source links, instructions and draft answers. Reconcile completed entries. |
| Jan 14 | Internal submission target | Finish authorized submissions by 17:00 PST. Record each receipt and version. Never file twice. Unanswered review or eligibility issues stay visibly open. |
| Jan 15 | Reserve day | Repair access, hosting and upload failures for unsubmitted entries. Verify receipts. Keep submitted features frozen. |
| Jan 16 | Official cutoff | Check receipts early. Resolve outstanding authorized filings before 23:59 PST. Do not schedule new feature work. |

## Technical decisions

| Area | Choice | Rationale and implementation |
|---|---|---|
| Repository | Git, npm workspaces, Node 24 LTS, strict TypeScript | One lockfile and one release command per application. Share pure logic and tests. Tag, package and roll back each app independently. |
| Web clients | React, Vite, CSS Modules and shared CSS variables | Mobile-first responsive web. One entry point per app, no app-store queue. Reuse accessible controls and loading states. Give each product its own copy, visual language and interaction. |
| Visuals | Native SVG, selected D3 scale/shape helpers, HTML tables | Draw precise data marks, provide keyboard/touch equivalents and support reduced motion. Use original artwork. Avoid a large charting dependency for simple cards. |
| API | Fastify on Node, Zod validation, maintained OAuth client library | Server-only credentials, same-origin handlers, narrow allowed operations. Validate upstream data at the boundary and tolerate optional fields. |
| Storage | Managed PostgreSQL with migrations, encryption via established libraries, secrets in host secret store | Row locking around refresh and write receipts. Store minimal per-app configuration and short-lived encrypted grants. No shared workout warehouse. |
| Hosting | Proposed Render HTTPS web service with allowlisted app subdomains and managed Postgres | One always-on deployment can serve ten independently versioned static bundles and route to isolated app configurations. Use verified, stable hostnames and host-only cookies. Pin earlier releases when adding another. Verify account, domain, pricing, data processing terms and region before provisioning. |
| Inference | Red Pen only, structured output from a vetted model | Prefer a contracted no-reuse endpoint parsing only a user-entered command with placeholders. Resolve routines locally on the server. No synced logs or notes to the model. Confirm processing rules even for typed commands. Evaluate local inference if terms or credentials block hosted use. |
| Verification | Vitest, fast-check, mock Hevy server, Playwright, axe, CI | Unit and property tests for data and solvers. Separate browser contexts per account and app. Produce a trace, accessibility report and three screenshot candidates per release. |
| Operations | CI from a private repo, environment-specific secrets, health endpoints and redacted metrics | Stage a tagged build, smoke test, promote the same artifact, record its hash and retain a known-good release. Avoid tracking pixels and user-level cross-app analytics. |

No spending is assumed. Use local development and deterministic mocks until authorized infrastructure exists. Confirm an always-on host, stable URLs, database and inference cost ceiling early. Measure an actual Red Pen request and cap tokens, per-session calls and daily cost before public use. The cloud workspace preview alone is not a durable judging URL.

### Proposed repository layout

```text
apps/<slug>/                    individual UI, API allowlist, copy, tests, policy and theme
services/gateway/               host routing, OAuth handlers, sessions, rate budget
packages/hevy/                  scopes, endpoint schemas, pagination and errors
packages/training/              units, exercise identity, comparable sets, time windows
packages/routines/              validation, transformations, immutable diffs
packages/ui/                    controls, empty states, charts and accessibility
packages/fixtures/              synthetic accounts, malformed payloads, API simulator
tests/journeys/                 ten release journeys and shared failure cases
ops/                            deployment, migration, backup and rollback instructions
releases/<slug>/<version>/      manifest, proofs, shots, form copy and judge guide
```

### Dependencies and implementation order

1. **First live slice.** Gym Court proves the full read-only path from a clean login to a verifiable result and a privacy-safe screenshot. Rep Atlas builds the set index. Gravity Ledger, The Missing Increment and First Dibs consume its exercise and comparison helpers. The Moving Split uses its date/window functions.
2. **Routine path.** Pit Stop establishes ordered loads and the routine reader. Red Pen adds immutable transformations and a single purpose-built write path. Proofreader reuses its validator without requesting write permissions. LocoLift joins the two read paths within its own authorization.
3. **Risk check.** On December 27 validate an actual model response, unsupported fields and a stale-source simulation. Validate a round trip against a permitted test account as soon as available. Before touching app slots, test a small two-machine sample and a missing-phase rotation with the shared data model. Quantify any extra implementation time at the next checkpoint.

### Authentication, data and safety

- Register separate clients only after the callback domain, product purpose and minimum scopes are fixed. An app’s configuration is selected by a trusted host mapping. Bind one-time OAuth state to the host, session and return path. Exchange the code server-side. Reject missing, reused, expired and cross-app state. Support denial without losing the sample mode.
- Store a random session handle in a Secure, HttpOnly, SameSite cookie scoped to one host. Do not put secrets or grants in client builds, browser storage, screenshots or logs. Protect writes against cross-site requests. Key all records by app and authorized account. Restrict database access accordingly and test isolation.
- Hevy access tokens last one hour and refresh tokens rotate on use. Serialize refresh per app and user with a database lock, replace the token atomically and reconnect on a lost or invalid refresh. Test two tabs refreshing simultaneously.
- Fetch only necessary pages of workouts or routines. Deduplicate by upstream IDs. Show coverage and partial results. Never make claims that require unscanned pages. Normalize units once and ask for display preferences when unavailable. Preserve nulls, set types, order, time zones and source references. Verify actual payloads and accepted write fields against the live reference before committing to them.
- The documented IP limit is 1,000 requests per five minutes across traffic from that IP. Start with an aggregate cap of 800, use fair queues and small page budgets. Routine creation is limited to 40 per five minutes per Hevy account, shared with other clients. A 429 has no Retry-After header. Stop, show the wait and resume reads after the window. Never blindly retry a write.
- Keep workout responses in memory only for the active task. No background polling for insights. Minimize stored preferences, keep optional body mass session-only, prevent private caching and delete derived records and grants promptly on removal, revocation or loss of authorization. Verify grant validity before serving stored data, handle upstream disconnects and schedule cleanup for inactive accounts. Test deletion and bounded backup expiry. No user-data model training or cross-user benchmarking.
- Require approval and user authorization before sharing Hevy-derived information with anyone else. Keep Gym Court private unless expressly cleared. Red Pen must disclose provider, purpose and retention, validate all outputs, protect originals, verify each copy, stop on unexpected results and re-read before resolving an unknown outcome. Disable writes through a per-app switch if necessary.
- Publish app-specific privacy and terms pages before review. Explain permissions, contact, processors, lawful basis, retention and deletion. Address any health-data conditions and explicit consent requirements where applicable. Omit a feature if it cannot be processed lawfully. Check licenses for dependencies, fonts and assets.

## Ten project briefs

The linked packets contain the entry pitch, draft API explanation, judge path, acceptance criteria, screenshot list and fields to verify. Review dates are targets for working builds, not public availability.

### 1. [Gym Court](entries/gym-court.md) · Funniest idea

**Dec 27 · 10 hours · read-workout**

Stand trial for your gym habits, with witnesses and exhibits drawn from your own workouts.

1. Connect and open the weekly docket. Rank eligible cases from at least six tested rules with a one-session fallback.
2. Tap Exhibit A to see the exact workout behind a claim. Use a different fact for the defense, or allow the user to contest the charge.
3. Select a plea and reveal a stamped verdict. Use a private preview with a redacted export only if explicitly cleared.

**Pass condition** — Every factual clause resolves to a logged fact. No “skipped” allegations from missing data. Ignore negative or implausible durations. Two visits that week yield a consistent case on unchanged logs. No appearance or health jokes.

**Fallback** — With one session, use a counted repetition or exercise cameo. With no logs, show a labeled trial using synthetic facts.

**If time slips** — Drop exports, audio, avatars and persistent criminal records before reducing evidence quality. Use an original courtroom illustration and type treatments.

### 2. [Rep Atlas](entries/rep-atlas.md) · Data visualization

**Dec 29 · 12 hours · read-workout**

See which weights and rep ranges improved even when your heaviest lift stayed the same.

1. Connect, choose a frequently logged weighted lift and confirm any variant filters. Select two windows.
2. Plot points with a non-dominated frontier. A point is dominated if another has at least its weight and reps and exceeds one. Highlight improvements at the same load.
3. Tap a point for date and source. Toggle an accessible data table with the same results.

**Pass condition** — Fixture with unchanged 100 kg single and 80 kg rising from 6 to 10 reps must show both truths. Test ties, units, outliers, window boundaries and missing rep counts. No inferred records on an untested load.

**Fallback** — Show one window of observed sets if a second is empty. Permit a different lift or the labeled sample.

**If time slips** — Keep two period selectors and direct point inspection. Drop animation, all-lift comparison and exports.

### 3. [Pit Stop](entries/pit-stop.md) · Utility

**Dec 30 · 12 hours · read-routine**

Plan the fewest plate moves across a barbell routine using the plates actually available.

1. Select a barbell block, confirm target total loads and choose a rack preset. Treat separate bars as separate plans.
2. Enumerate feasible sleeve stacks with exact integer weights. Minimize moves by dynamic programming over ordered stacks. A transition preserves the longest common inner prefix.
3. Step through a large next-change card. Remove an available plate pair and replan from the current physical bar.

**Pass condition** — Compare against brute-force small inventories. Verify every load, maximum inventory, symmetry, back-offs and impossible targets. Start empty unless specified. Count one add/remove per plate per side. Bound search and label any feasible but unproven result.

**Fallback** — Missing routine loads are editable before solving. An impossible target explains the shortage and asks permission before changing the target.

**If time slips** — Keep an exact solver for bounded rack presets. Drop arbitrary custom plates before compromising correctness. Never label an approximate plan optimal.

### 4. [Gravity Ledger](entries/gravity-ledger.md) · Niche solution

**Dec 31 · 8 hours · read-workout**

Track added weight and total system load separately for strict weighted pull-ups and dips.

1. Select strict pull-ups or dips, confirm the logged weight convention and separate variants.
2. Enter two dated body masses in the current session. Show the exact calculation beside each set.
3. Toggle added load and total load and inspect the supporting attempts at equal reps.

**Pass condition** — 70 kg plus 30 kg gives 100 kg and 80 kg plus 30 kg gives 110 kg. Reject missing or invalid body mass, assisted variants and double-counted totals. Avoid claiming this measures biomechanics or pure strength.

**Fallback** — Keep added-weight history usable with missing body mass. For no eligible sets, provide a sample and guidance on eligible exercises.

**If time slips** — Keep two movements and manual dates. Defer body measurement imports, leaderboards, formulas for estimated max and competition scoring.

### 5. [The Missing Increment](entries/missing-increment.md) · Insight

**Jan 1 · 6 hours · read-workout**

Find oversized jumps between weights and choose a practical target for your next session.

1. Choose a lift, confirm a working weight and enter the next available weight. Compare two exercises where possible.
2. Show the absolute gap, percentage and earlier attempts at the two exact loads. Display counts and dates.
3. Choose a rep target or an available intermediate load and generate a private next-session card.

**Pass condition** — 7.5 to 10 kg displays 33.3% and 80 to 82.5 kg displays 3.1%. Test zero, equal and mixed units. Separate observed misses from missing attempts. Never claim the gap caused a plateau.

**Fallback** — When the next load has never been attempted, show arithmetic and a target only. With no valid lift, use the sample.

**If time slips** — Skip automatic equipment inference, progression forecasts and deep links. Protect the history comparison and target card.

### 6. [Red Pen](entries/red-pen.md) · AI and agents

**Jan 3 · 18 hours · modify-routine**

Turn coaching instructions into reviewable Hevy routine changes and approve each new copy.

1. Select up to two routines. Enter “Remove one working set of rows on both days and keep warm-ups.” Use structured inference to extract selection, exclusions and operation.
2. Resolve ambiguous names interactively. Support set counts, load percentages and exclusions. Explain rounding, show an itemized diff and allow rejecting each edit.
3. Confirm selected copies, re-read originals, detect changes and create one copy at a time. Verify the result and show successes separately from failures.

**Pass condition** — By Dec 27 prove a schema-valid plan and routine round-trip on fixtures. Test warm-ups, unsupported fields, ambiguity, no-op, stale source, double click, plan injection, partial failure and unknown POST outcome. Never overwrite originals. Require a confirmed test account for live copies.

**Fallback** — No routines or available slots means a rehearsal with sample data or an exportable preview. Do not imply any write succeeded. If inference fails, show a clear error and retry option.

**If time slips** — Drop substitutions, voice, files and bulk editing. If provider, permissions or safe writes fail, reassess as a read-only AI diff before registration or seek re-review. A scripted chatbot does not pass.

### 7. [Routine Proofreader](entries/routine-proofreader.md) · Utility

**Jan 4 · 6 hours · read-routine, read-workout**

Catch suspicious loads, duplicates and missing targets before starting a Hevy routine.

1. Pick a routine and scan it. Run three checks for exact duplicate blocks, incomplete type-specific targets and very unusual positive loads with enough prior evidence.
2. Open the exact affected row and matching prior sets. Describe a possible unit mismatch without declaring an error.
3. Dismiss intentional exceptions and review the final count of checked versus unassessable rows.

**Pass condition** — Detect an 80 kg fixture against repeated 20–25 kg sets. No warnings on legitimate supersets, bodyweight movements, timed exercises or deliberate back-offs. Clean results must state which checks ran.

**Fallback** — With no history, run structural checks only. With no routines show a sample faulty program.

**If time slips** — Keep read-only. Drop PDF, automatic fixes and persistent dismissal preferences.

### 8. [First Dibs](entries/first-dibs.md) · Insight

**Jan 5 · 10 hours · read-workout**

Compare a lift early and late in your sessions, then plan a personal exercise-order test.

1. Choose a priority lift and confirm the exercise order recorded reflects actual order. Define early as first and late as third or later. Exclude ambiguous supersets.
2. Pair nearby sessions within 42 days using nearest unused match and a deterministic tie-break. Show all pairs and the median paired rep difference.
3. Generate four alternating sessions, early–late–late–early, holding load and target effort comparable. Offer an export and later comparison from new logs.

**Pass condition** — No reused sessions, no warm-up comparisons, no averaging unmatched loads. Under four pairs, withhold directional advice. Four is a product guardrail, not statistical significance. Show possible confounders and avoid causal claims.

**Fallback** — If positions never change or pairs are insufficient, provide the prospective test and explicitly state why no retrospective result is available.

**If time slips** — Keep the four-session experiment and raw pairs. Drop reminders, automated tracking and predictive models.

### 9. [LocoLift](entries/locolift.md) · Utility

**Jan 7 · 14 hours · read-routine, read-workout**

Switch gyms and recover the right machine settings, previous loads and routine alternatives.

1. Pick a routine, create two short gym labels and save one machine setting per gym. Bulk-assign prior sessions by selected dates with preview and undo.
2. Switch gyms. Split the selected machine’s chart into separate histories, keep unknown sessions separate and restore the correct setup card.
3. Mark a station unavailable, choose a previously performed alternative and preview the gym-specific plan with its own last load. Export locally.

**Pass condition** — Test two leg presses with overlapping histories, visits to both gyms on one day, undo and account switching. Never infer GPS, convert machine loads or auto-assign unknown records. Aim for a first useful switch within 90 seconds.

**Fallback** — Single-gym users can start with a settings card and unassigned history. Use the two-gym sample to explain why assignment matters.

**If time slips** — Remove GPS, discovery, photos, automated machine matching and Hevy write-back. If necessary reduce to a manual two-gym switch with settings and split history.

### 10. [The Moving Split](entries/moving-split.md) · Data visualization

**Jan 8 · 10 hours · read-workout**

Turn irregular training weeks into a clear view of completed program cycles and gaps.

1. Choose a rotation, starting day and time zone. Suggest session labels using exercise overlap and allow a correction.
2. Toggle between weeks and completed rotations. Keep the same session IDs across both views. Mark extra, missing and unclassified sessions explicitly.
3. Inspect a long interval and its source workouts. Recompute after a correction and offer an accessible list.

**Pass condition** — Replay a sequence across Sunday, month boundaries and daylight saving time. Verify no dropped or duplicated workouts. Incomplete cycles must remain incomplete. A logging gap cannot prove a skipped workout.

**Fallback** — With sparse data, show a partial rotation and a manually labeled view. A sample illustrates multiple cycles.

**If time slips** — Keep a clear two-state transition and manual labels. Drop automatic discovery of arbitrary programs, animations and poster export.

## Definition of submission-ready

Engineering completion, integration review, contest submission and public launch are four separate states. Keep a per-app evidence record. Zero of ten apps has passed these checks at planning time.

1. Scope and category verified. App slot, permissions, origin and approved use recorded.
2. Deterministic tests and app-specific acceptance checks pass on the release build.
3. Live OAuth and own-account flow pass with correct permissions and room for judges.
4. Privacy, terms, expiration, disconnect, deletion and provider controls verified.
5. Stable HTTPS link, accessible source and release tag tested from a clean browser.
6. Three safe screenshots, pitch, API explanation and test instructions verified.
7. Required portal review requested or documented as inapplicable. Judge access confirmed.
8. Final regression passes. Frozen build and form answers match exactly.

### Required test matrix

- **Test accounts** — Synthetic empty, one-session, sparse, mixed units, long history, missing targets, supersets, ties and renamed exercises. Verify the real path on a permitted live account from a clean browser. A reviewer must be able to connect their own account. Do not consume all ten test connections. Clearly label sample mode and never blend it with live data.
- **Clients** — Mobile and desktop Chromium and WebKit, desktop Firefox, narrow viewport, keyboard, screen reader labels, color contrast and reduced motion. Include Android and iOS hardware checks when available. Distinguish emulation from physical-device tests.
- **Failures** — API timeouts, revoked access, missing scopes, duplicates, invalid pages, 401, 429, 5xx, offline state, empty routines, failing inference and interrupted writes. Exercise reconnect, erase and account change. Never claim a result or write that cannot be verified.
- **Quality targets** — Show a usable sample within two seconds on a representative test connection and aim for a first real result within a minute after consent for typical logs. For LocoLift allow 90 seconds including setup. Measure, report exceptions and show progress on longer imports. No open credential, data isolation, corruption, wrong-result or blocked-journey defects at release.
- **Final proof** — Open every public URL in a clean session, run the exact judge instructions and confirm policy pages, repo access and screenshot accuracy. Test one app’s rollback without changing other pinned builds. Handle critical safety issues promptly, document any post-entry fix and communicate with the organizer as appropriate.

### Submission assets and authority

The reviewed Typeform asks for project name, a pitch of up to 100 characters, audience, API use, portal app name and public client ID, origin, tools, category, live link, three screenshots, data handling, privacy URL and confirmations. Demo video is optional and at most two minutes. The landing page also requests a repository. Prepare a reviewer-accessible source link and a short judge guide for each app even if the current form lacks a dedicated field. Use safe synthetic screenshot records from actual builds. Check for form changes and duplicate filings before submission.

I handle all code, design, QA, deployment preparation, release notes and form drafting in active work sessions. External actions require the appropriate account authority. The entrant supplies or confirms factual personal fields, eligibility, ownership, privacy-controller details, prior-project history, consent to rules and any optional promotion. Use secure host or portal flows for credentials. Authorize live account writes, paid services, public deployments and actual filings separately as needed. No secrets in chat or submission packs. No submission is complete without its own receipt.

**Blocking questions for the organizer, prepared for use if needed**

- May one entrant submit distinct apps to the same main category, specifically three Utility, two Data Visualization and two Insight entries?
- Can judges evaluate an app within the development connection limit while integration review is pending? How are judge connections reserved?
- Does a separate Developer Portal review request accompany the Typeform for this app, and how should a repository and judge guide be supplied if there is no dedicated field?

## Sources checked December 23, 2026

- [Hevy Labs rules](https://www.hevyapp.com/labs/rules/) and [competition overview](https://www.hevyapp.com/labs/)
- [Submission form](https://form.typeform.com/to/CEbSAyiA) and [Developer Portal](https://developers.hevy.com/labs)
- [OAuth](https://developers.hevy.com/authentication), [API reference](https://developers.hevy.com/docs), [rate limits](https://developers.hevy.com/rate-limits) and [developer terms](https://developers.hevy.com/terms)
- Organizer clarification supplied in the conversation about the ten-app cap, rejected apps and individual awards.
