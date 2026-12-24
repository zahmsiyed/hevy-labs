# Routine Proofreader

Open `/routine-proofreader/` on the shared server. **Upper body A** opens with a scan of seven fictional exercise blocks. Choose **Unusual load** to compare the planned 80 kg shoulder press with six recent 20–25 kg sets. Expand **Inspect 6 source sets** to see the dates, workouts and targets. Switch to pounds to inspect the same evidence in another unit. The possible unit mix-up is a question for the lifter.

Select **Mark intentional** to dismiss a finding. Open **Dismissed**, expand the item and choose **Restore finding** to bring it back. **Coverage** shows which rows could be checked. Change the routine to **Lower body B** and choose **Scan routine** for a clean report. Rescanning, switching data sources or leaving the page resets dismissals.

## Checks and limits

- **Load comparison** uses positive regular weighted sets from the same exercise ID at the requested rep count or within the planned range. It compares against the heaviest matching set in each of the four to six most recent distinct matching workouts. The alert threshold is twice the highest of these loads. A lower threshold of 1.75 times applies when interpreting the planned number as pounds would land within 5% of the recent range.
- **Missing target** requires at least two regular sets in the same block with a consistent type of target. Reps, complete rep ranges, duration, distance and custom metrics count.
- **Duplicate block** compares exercise ID, rest and every ordered target field in fully specified regular weighted blocks. Different planned back-offs stay separate.

These conservative rules skip supersets and exclude warm-ups, failure and drop sets from the working-set counts. A matching exercise ID alone cannot distinguish machines at different gyms or per-hand versus combined loads. The thresholds are product choices. A clean scan covers eligible rows only.

The optional connected view requires `read-routine` and `read-workout`. All checks run in memory. The app does not modify Hevy, persist dismissal preferences or call an inference service. Without comparable history, only structural checks run. The shared sample remains available to accounts without routines.

Run `npx vitest run apps/routine-proofreader` and `npx playwright test apps/routine-proofreader`. Browser tests use sample data and a simulated account.
