# The Moving Split · Data visualization

**Planning draft only.** Target review packet by Jan 8 PST. App-specific budget 10 hours. Revalidate against the release before using any text.

## Entry copy

**Pitch · 85/100 characters**

Turn irregular training weeks into a clear view of completed program cycles and gaps.

**Audience and experience**

For lifters on rotating programs. Compare calendar weeks with completed session sequences and see exactly which gaps reflect timing, missing logs or uncertain labels.

**How the integration works**

Read completed workout timestamps, titles and exercise identities. Infer possible labels using transparent rules and allow user corrections. No writes.

Proposed scopes — `read-workout`. Confirm against the real endpoint contract and narrow where possible before registering.

## Build tasks and judge walkthrough

Start in a clean browser. Offer a clearly labeled synthetic example and a separate Connect Hevy button. Demonstrate with the judge’s own account. Support cancellation. Complete these steps in the release build and revise into exact click instructions.

1. Choose a rotation, starting day and time zone. Suggest session labels using exercise overlap and allow a correction.
2. Toggle between weeks and completed rotations. Keep the same session IDs across both views. Mark extra, missing and unclassified sessions explicitly.
3. Inspect a long interval and its source workouts. Recompute after a correction and offer an accessible list.

**Acceptance test**

Replay a sequence across Sunday, month boundaries and daylight saving time. Verify no dropped or duplicated workouts. Incomplete cycles must remain incomplete. A logging gap cannot prove a skipped workout.

**Sparse history**

With sparse data, show a partial rotation and a manually labeled view. A sample illustrates multiple cycles.

**Cut line**

Keep a clear two-state transition and manual labels. Drop automatic discovery of arbitrary programs, animations and poster export.

## Capture list

Use the actual frozen UI with synthetic records. No account identifiers or tokens. Confirm uploads meet the current form’s constraints.

- [ ] moving-split-01.png — Calendar weeks
- [ ] moving-split-02.png — Same sessions by rotation
- [ ] moving-split-03.png — Gap detail and label correction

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
