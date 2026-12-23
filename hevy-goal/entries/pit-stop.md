# Pit Stop · Utility

**Planning draft only.** Target review packet by Dec 30 PST. App-specific budget 12 hours. Revalidate against the release before using any text.

## Entry copy

**Pitch · 89/100 characters**

Plan the fewest plate moves across a barbell routine using the plates actually available.

**Audience and experience**

For barbell lifters. Pick a routine and a rack inventory to see exactly which plates to remove and add, in order, at each transition.

**How the integration works**

Read ordered planned loads from selected routines. Users confirm bar mass, units, symmetric plate pairs, optional collars and consecutive sets sharing a bar. No Hevy writes.

Proposed scopes — `read-routine`. Confirm against the real endpoint contract and narrow where possible before registering.

## Build tasks and judge walkthrough

Start in a clean browser. Offer a clearly labeled synthetic example and a separate Connect Hevy button. Demonstrate with the judge’s own account. Support cancellation. Complete these steps in the release build and revise into exact click instructions.

1. Select a barbell block, confirm target total loads and choose a rack preset. Treat separate bars as separate plans.
2. Enumerate feasible sleeve stacks with exact integer weights. Minimize moves by dynamic programming over ordered stacks. A transition preserves the longest common inner prefix.
3. Step through a large next-change card. Remove an available plate pair and replan from the current physical bar.

**Acceptance test**

Compare against brute-force small inventories. Verify every load, maximum inventory, symmetry, back-offs and impossible targets. Start empty unless specified. Count one add/remove per plate per side. Bound search and label any feasible but unproven result.

**Sparse history**

Missing routine loads are editable before solving. An impossible target explains the shortage and asks permission before changing the target.

**Cut line**

Keep an exact solver for bounded rack presets. Drop arbitrary custom plates before compromising correctness. Never label an approximate plan optimal.

## Capture list

Use the actual frozen UI with synthetic records. No account identifiers or tokens. Confirm uploads meet the current form’s constraints.

- [ ] pit-stop-01.png — Routine and available plates
- [ ] pit-stop-02.png — Full sequence with move count
- [ ] pit-stop-03.png — Replan after unavailable pair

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
