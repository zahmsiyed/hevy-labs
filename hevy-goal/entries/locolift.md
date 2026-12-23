# LocoLift · Utility

**Planning draft only.** Target review packet by Jan 7 PST. App-specific budget 14 hours. Revalidate against the release before using any text.

## Entry copy

**Pitch · 92/100 characters**

Switch gyms and recover the right machine settings, previous loads and routine alternatives.

**Audience and experience**

For people who train at multiple gyms. Use private gym profiles to separate incompatible machine histories and preview a routine adapted to available equipment.

**How the integration works**

Read routines and past exercise sets. Users label gym and machine associations themselves. Keep settings and mappings private and isolated per app. Export a plan without writing to Hevy in this release.

Proposed scopes — `read-routine`, `read-workout`. Confirm against the real endpoint contract and narrow where possible before registering.

## Build tasks and judge walkthrough

Start in a clean browser. Offer a clearly labeled synthetic example and a separate Connect Hevy button. Demonstrate with the judge’s own account. Support cancellation. Complete these steps in the release build and revise into exact click instructions.

1. Pick a routine, create two short gym labels and save one machine setting per gym. Bulk-assign prior sessions by selected dates with preview and undo.
2. Switch gyms. Split the selected machine’s chart into separate histories, keep unknown sessions separate and restore the correct setup card.
3. Mark a station unavailable, choose a previously performed alternative and preview the gym-specific plan with its own last load. Export locally.

**Acceptance test**

Test two leg presses with overlapping histories, visits to both gyms on one day, undo and account switching. Never infer GPS, convert machine loads or auto-assign unknown records. Aim for a first useful switch within 90 seconds.

**Sparse history**

Single-gym users can start with a settings card and unassigned history. Use the two-gym sample to explain why assignment matters.

**Cut line**

Remove GPS, discovery, photos, automated machine matching and Hevy write-back. If necessary reduce to a manual two-gym switch with settings and split history.

## Capture list

Use the actual frozen UI with synthetic records. No account identifiers or tokens. Confirm uploads meet the current form’s constraints.

- [ ] locolift-01.png — Two gym profiles
- [ ] locolift-02.png — Separated machine histories
- [ ] locolift-03.png — Adapted routine preview

## Release evidence to fill

- Portal app name and public client ID — pending
- Stable HTTPS app, privacy, terms and judge guide URLs — pending
- Repository link, release tag, commit, test report and reviewer access — pending
- Origin — Prior LocoLift experimentation disclosed. Determine whether this is a continuation and answer the origin question accurately.
- Actual stack, AI tools used, recipients, retention and deletion — pending verification
- Integration review state, reference, date and outstanding questions — pending
- Owner attestations, optional publicity preferences and authority to file — pending
- Contest submission receipt and timestamp — pending

- [ ] Scope and category verified. App slot, permissions, origin and approved use recorded.
- [ ] Deterministic tests and app-specific acceptance checks pass on the release build.
- [ ] Live OAuth and own-account flow pass with correct permissions and room for judges.
- [ ] Privacy, terms, expiration, disconnect, deletion and provider controls verified.
- [ ] Stable HTTPS link, accessible source and release tag tested from a clean browser.
- [ ] Three safe screenshots, pitch, API explanation and test instructions verified.
- [ ] Required portal review requested or documented as inapplicable. Judge access confirmed.
- [ ] Final regression passes. Frozen build and form answers match exactly.

Keep personal fields private. Never paste a client secret, access token, API key or password into the form, demo, repository or screenshots. File once per app at [Hevy Labs](https://form.typeform.com/to/CEbSAyiA) only after final approval.
