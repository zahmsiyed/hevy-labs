# Red Pen

Open `/red-pen/` in the shared development server. The sample begins on a 10% deload preview. Expand an exercise to inspect the arithmetic and compare the source. In **Fewer sets** → **Review edits**, choose the rowing variations, then select **Show changes**. Deselect any individual edit. Open the final copy review and confirm a synthetic rehearsal. The receipt identifies which copies passed the in-memory simulation.

## Inference

Red Pen uses a five-class multinomial logistic regression model trained on 333 authored English phrases. Its inputs are unique word features with numbers normalized. This model selects the action for each clause. Explicit guards reject uncertain results, invalid quantities, conflicting operations and unsupported requests. A separate resolver matches normalized exercise names, applies exclusions and asks the user to select among ambiguous variants. The model runs in JavaScript on this device, without an inference service, request logging or learning from account data.

Regenerate the frozen model from the repository root using `npx tsx packages/routines/train.ts`. The tests in `packages/routines/interpret.test.ts` include 20 held-out authored phrases across all five labels. Correct classification on this small suite does not establish accuracy for unrestricted English. Use the previews to verify meaning. The model handles at most two clauses about working set counts and percentage load changes with one named exclusion. Warm-ups are always preserved. Special failure and drop-set blocks are protected. Titles and amounts stay visible for manual review.

## Data and safety

No model inputs leave the browser. The source routines and selected operations are sent to this app’s own server only for explicitly confirmed live saves. Rehearsals never write to Hevy. An exported private JSON preview includes routine details and notes and should stay on the owner’s device. The `modify-routine` scope includes reads. Only new routine creation is used. The gateway re-reads originals and recalculates approved copies, checks existing names, records attempts and verifies returned training fields. Free accounts may have only four standalone routines. Rename conflicting copies in Hevy or export the preview. An uncertain save stops the queue. **Check saved copy** sends the approved plan to a separate receipt check on this app’s server. It can only read routines in Hevy. It requires a recorded attempt for this account and plan, plus one exact match. A known copy ID must also match. Only verified results permit a separate confirmation of any remaining item. A preflight conflict blocks creation and keeps the queue paused. Never repeat an uncertain write to force progress.

Run `npx vitest run packages/routines apps/red-pen` and `npx playwright test apps/red-pen`. Use the gateway suite for server integration coverage. No live OAuth, production write, review approval or contest submission is implied by simulator results.
