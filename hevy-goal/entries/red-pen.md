# Red Pen · AI and agents

**Planning draft only.** Target review packet by Jan 3 PST. App-specific budget 18 hours. Revalidate against the release before using any text.

## Entry copy

**Pitch · 90/100 characters**

Turn coaching instructions into reviewable Hevy routine changes and approve each new copy.

**Audience and experience**

For lifters editing several routines. Interpret short instructions, resolve ambiguous targets, display each proposed change and create only the copies the user approves.

**How the integration works**

Read routines via modify-routine and create approved routine copies. Parse the user’s instruction into a restricted edit plan. Resolve exercise references and perform all arithmetic on the server. No model training. Disclose the actual inference path before use.

Proposed scopes — `modify-routine`. Confirm against the real endpoint contract and narrow where possible before registering.

## Build tasks and judge walkthrough

Start in a clean browser. Offer a clearly labeled synthetic example and a separate Connect Hevy button. Demonstrate with the judge’s own account. Support cancellation. Complete these steps in the release build and revise into exact click instructions.

1. Select up to two routines. Enter “Remove one working set of rows on both days and keep warm-ups.” Use structured inference to extract selection, exclusions and operation.
2. Resolve ambiguous names interactively. Support set counts, load percentages and exclusions. Explain rounding, show an itemized diff and allow rejecting each edit.
3. Confirm selected copies, re-read originals, detect changes and create one copy at a time. Verify the result and show successes separately from failures.

**Acceptance test**

By Dec 27 prove a schema-valid plan and routine round-trip on fixtures. Test warm-ups, unsupported fields, ambiguity, no-op, stale source, double click, plan injection, partial failure and unknown POST outcome. Never overwrite originals. Require a confirmed test account for live copies.

**Sparse history**

No routines or available slots means a rehearsal with sample data or an exportable preview. Do not imply any write succeeded. If inference fails, show a clear error and retry option.

**Cut line**

Drop substitutions, voice, files and bulk editing. If provider, permissions or safe writes fail, reassess as a read-only AI diff before registration or seek re-review. A scripted chatbot does not pass.

## Capture list

Use the actual frozen UI with synthetic records. No account identifiers or tokens. Confirm uploads meet the current form’s constraints.

- [ ] red-pen-01.png — Instruction and clarification
- [ ] red-pen-02.png — Selectable before/after diff
- [ ] red-pen-03.png — Verified copy receipt with original intact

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
