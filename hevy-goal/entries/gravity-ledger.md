# Gravity Ledger · Niche solution

**Planning draft only.** Target review packet by Dec 31 PST. App-specific budget 8 hours. Revalidate against the release before using any text.

## Entry copy

**Pitch · 90/100 characters**

Track added weight and total system load separately for strict weighted pull-ups and dips.

**Audience and experience**

For weighted calisthenics athletes. Compare matched strict sets while accounting for changes in body mass, with separate records for added weight and total system load.

**How the integration works**

Read exercise identities and logged loads and reps. Confirm added-load convention and ask for dated body mass manually in memory. Do not request the Hevy body-measurement scope.

Proposed scopes — `read-workout`. Confirm against the real endpoint contract and narrow where possible before registering.

## Build tasks and judge walkthrough

Start in a clean browser. Offer a clearly labeled synthetic example and a separate Connect Hevy button. Demonstrate with the judge’s own account. Support cancellation. Complete these steps in the release build and revise into exact click instructions.

1. Select strict pull-ups or dips, confirm the logged weight convention and separate variants.
2. Enter two dated body masses in the current session. Show the exact calculation beside each set.
3. Toggle added load and total load and inspect the supporting attempts at equal reps.

**Acceptance test**

70 kg plus 30 kg gives 100 kg and 80 kg plus 30 kg gives 110 kg. Reject missing or invalid body mass, assisted variants and double-counted totals. Avoid claiming this measures biomechanics or pure strength.

**Sparse history**

Keep added-weight history usable with missing body mass. For no eligible sets, provide a sample and guidance on eligible exercises.

**Cut line**

Keep two movements and manual dates. Defer body measurement imports, leaderboards, formulas for estimated max and competition scoring.

## Capture list

Use the actual frozen UI with synthetic records. No account identifiers or tokens. Confirm uploads meet the current form’s constraints.

- [ ] gravity-ledger-01.png — Matched strict attempts
- [ ] gravity-ledger-02.png — Body mass and added load breakdown
- [ ] gravity-ledger-03.png — Side-by-side record comparison

## Release evidence to fill

- Portal app name and public client ID — pending
- Stable HTTPS app, privacy, terms and judge guide URLs — pending
- Repository link, release tag, commit, test report and reviewer access — pending
- Origin — Verify whether this implementation existed before Hevy Labs.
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
