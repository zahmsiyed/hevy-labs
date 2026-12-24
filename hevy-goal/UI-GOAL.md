# Goal for the build thread — redesign all ten Hevy Labs apps

Make each entry recognizable from one phone screenshot with the logo covered. A lifter between sets should understand what the app does, see the useful result or first action, and know how to verify it. Implement the redesigns in the existing apps, test them, and carry them through the release process already authorized in this thread. Begin with **Gym Court** and continue through the ten entries in order.

## Start in the working implementation

Preserve current changes. Check the active branch, existing deployment records and any newer build work. The repository's planning branch is `main`. The known implementation branch is `hosting-candidates`. If the current thread has newer app code, bring in only the design skills and this brief. Do not rebuild the portfolio from the planning files.

Keep [GOAL.md](GOAL.md), [plan.json](plan.json) and [the entry specifications](entries/) as the source of product behavior, release requirements and permissions. Treat this brief as the visual and interaction direction. Preserve the distinction between sample, connected and restricted pilot experiences. No new authority for spending, account changes, promotion or submission is granted here.

## Work one app at a time

1. **See what a judge sees.** Use `$hevy-ui` and the matching [entry brief](../.agents/skills/hevy-ui/references/entries.md). Open the working sample on a phone-sized screen, complete its main task and capture the current result. Identify the strongest existing element and the biggest obstacle to understanding or using it.
2. **Explore three different layouts.** Show the same populated screen three ways. Change what comes first, how the user acts and where evidence appears. Compare actual visuals at phone size. Product Design's audit and ideation tools are useful when available. Local rendered prototypes also work. Use `$design-taste-frontend` for fresh art direction if the options still look interchangeable. Choose the strongest direction yourself, record why and proceed with implementation.
3. **Build around the task.** Use `$interface-design` for hierarchy, type, spacing, states and the defining interaction. Share accessible controls, authentication and data logic. Give each app its own composition. Keep account and sample status clear without making the account header the focal point of every entry. Use `$ui-ux-pro-max` for targeted chart or interaction questions. Keep design decisions local to the app.
4. **Refine the working result.** Use `$impeccable` to distill clutter, adapt the layout to actual phone use and polish the chosen direction. Use `$web-design-guidelines` on changed components. Resolve findings in context and inspect the result again. If a skill is missing from the thread's menu, read its local instructions in the [skills directory](../.agents/skills/README.md).

## The ten design directions

| Entry | What the judge should experience |
| --- | --- |
| **1. Gym Court** | An illustrated court case. Lead with the accusation. Try the existing judge in the margin so the evidence is within reach. Tap a claim to open the logged session, hear the defense, plead and reveal a stamped verdict. An appeal changes the ruling in place. |
| **2. Rep Atlas** | An annotated sports chart. The sample should show 80 kg improving from 6 to 10 reps while the 100 kg single holds steady. Put the comparison on the plot and make each set inspectable by touch, keyboard and table. |
| **3. Pit Stop** | A motorsport pit board readable at arm's length. Show the sleeve, which plates stay and the next change per side. Make completion easy with one thumb. Replan from the actual stack when a pair disappears. |
| **4. Gravity Ledger** | A training ledger with aligned columns and precise numerals. At a fixed 30 kg added, show how 70 and 80 kg body masses produce 100 and 110 kg totals. Label recorded and computed values. |
| **5. The Missing Increment** | A weight ruler that makes the size of a jump visible. Compare 33.3% and 3.1% steps on one relative scale. Link attempts to a practical next target. Distinguish missing attempts from misses. |
| **6. Red Pen** | A coach's annotated manuscript. Attach edits to exercise rows, show original and proposed values together, preserve warm-ups and confirm each copy. Make a rehearsal visibly distinct from a verified save. |
| **7. Routine Proofreader** | A line-by-line inspection of the routine. Open an 80 kg flag directly beside the usual 20–25 kg history. Let a lifter dismiss and restore it without losing their place. |
| **8. First Dibs** | A paired exercise-order comparison with two sessions on the same axis. Open either workout. When there are fewer than four valid pairs, lead with the four-session experiment and explain the uncertainty. |
| **9. LocoLift** | A familiar machine setup that changes with the gym. Keep the seat setting and last load in the same reading position as the gym switches. Keep unknown sessions unassigned and each machine's loads separate. |
| **10. The Moving Split** | A calendar that reorganizes into training rotations. Keep the selected session identifiable through the change, preserve every workout exactly once and let the lifter correct labels in context. |

## What earns a pass

- Compare the opening screens side by side at small size, then in grayscale with the branding hidden. If two apps could swap content unchanged, revise their hierarchy or interaction. Remove any repeated hero, badge, metric tile, gradient or card that competes with the task. Use original or appropriately licensed artwork and type.
- Verify at 320 CSS px wide, 390 × 844 and 1440 × 900. Check keyboard access, focus after dialogs, contrast, zoom, touch targets, long labels, units, reduced motion and error recovery. A visual flourish must leave the final state readable immediately.
- Run the app's decisive acceptance test, a sparse or failure case, the relevant unit and browser journeys, accessibility checks and the production build. Fix regressions and recapture. Keep the existing evidence and confirmation safeguards intact.
- Save before and after views and the three required submission shots per app from the actual build using clearly labeled synthetic data. Record the revision, evidence paths, test results, deployment status and remaining blockers. Report visual completion, production verification and submission readiness separately, each out of ten.

Start by comparing three Gym Court openings using the same sample charge. Implement the winner, verify the exhibit, defense, plea and appeal on a phone, then move to Rep Atlas. Continue around external blockers and report only what you verified.
