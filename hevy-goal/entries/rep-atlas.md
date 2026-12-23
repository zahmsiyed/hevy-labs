# Rep Atlas · Data visualization

**Planning draft only.** Target review packet by Dec 29 PST. App-specific budget 12 hours. Revalidate against the release before using any text.

## Entry copy

**Pitch · 87/100 characters**

See which weights and rep ranges improved even when your heaviest lift stayed the same.

**Audience and experience**

For lifters whose records appear flat. Overlay two periods of actual sets to see the strongest observed combinations of weight and reps.

**How the integration works**

Read dated working sets for one chosen exercise. Use recorded weight and reps, separate incompatible equipment and exclude warm-ups. No max estimation or writes.

Proposed scopes — `read-workout`. Confirm against the real endpoint contract and narrow where possible before registering.

## Build tasks and judge walkthrough

Start in a clean browser. Offer a clearly labeled synthetic example and a separate Connect Hevy button. Demonstrate with the judge’s own account. Support cancellation. Complete these steps in the release build and revise into exact click instructions.

1. Connect, choose a frequently logged weighted lift and confirm any variant filters. Select two windows.
2. Plot points with a non-dominated frontier. A point is dominated if another has at least its weight and reps and exceeds one. Highlight improvements at the same load.
3. Tap a point for date and source. Toggle an accessible data table with the same results.

**Acceptance test**

Fixture with unchanged 100 kg single and 80 kg rising from 6 to 10 reps must show both truths. Test ties, units, outliers, window boundaries and missing rep counts. No inferred records on an untested load.

**Sparse history**

Show one window of observed sets if a second is empty. Permit a different lift or the labeled sample.

**Cut line**

Keep two period selectors and direct point inspection. Drop animation, all-lift comparison and exports.

## Capture list

Use the actual frozen UI with synthetic records. No account identifiers or tokens. Confirm uploads meet the current form’s constraints.

- [ ] rep-atlas-01.png — Two-period comparison
- [ ] rep-atlas-02.png — Selected source set
- [ ] rep-atlas-03.png — Matched-load gain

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
