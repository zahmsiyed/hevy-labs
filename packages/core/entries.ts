import type { AppId } from './catalog'

type Entry = { category: string; description: string; steps: string[]; live: string; limits: string }
export const entries: Record<AppId, Entry> = {
  'gym-court': {
    category: 'Funniest Idea',
    description:
      'A workout called “Quick Upper” that ran for 96 minutes is Exhibit A. A cartoon judge hears both sides, cites the log, then lets the lifter appeal. A weekly rotation chooses among supported cases, including repeat titles, high rep counts and favorite openers.',
    steps: [
      'Choose **View evidence** on False advertising. Check the 96-minute workout and return to court.',
      'Open **Hear defense** to see the same session’s 16 sets. Choose **Back to court**, then **Guilty**.',
      'Choose **Appeal ruling**, then **Not guilty**. Open **Next charge** for Curl conspiracy.',
    ],
    live: 'Choose an available case and check its exhibit against the source workout. The docket can fall back to one eligible completed session.',
    limits:
      'Only the most recent 30 loaded workouts are considered. Implausible durations are excluded. Verdicts stay private. Public sharing is disabled pending clearance.',
  },
  'rep-atlas': {
    category: 'Best Data Visualization',
    description:
      'A 100 kg single can hide four extra reps at 80 kg. Two observed strength frontiers show where a lifter improved. Each marker opens the exact recorded sets, and a table offers the same evidence without the chart.',
    steps: [
      'Compare the 100 kg top set with **80 kg +4**. The earlier and later bests are 6 and 10 reps.',
      'Select the later 80 kg × 10 point and inspect Set 2. Choose **Compare this load**.',
      'Select **90 kg +2**, then **Table**. Inspect a row or change the date ranges.',
    ],
    live: 'Select a weighted lift with repetitions. Set two nonoverlapping windows and inspect a point. One populated window can show observed sets even without matched gains.',
    limits:
      'Template identity cannot distinguish every machine or technique change. Comparisons require matched recorded loads. There is no estimated max or interpolation of missing sets.',
  },
  'pit-stop': {
    category: 'Best Utility',
    description:
      'Plan a complete barbell block before moving a plate. The optimizer keeps useful inner plates in place across future sets and gives physical removal and addition instructions for each side of the bar.',
    steps: [
      'Open **Full sequence**. Inspect the 10-move, six-set plan and the 20 / 10 / 10 stack.',
      'Close it, choose **Start loading**, then advance twice with **Set loaded · Next**.',
      'Choose **Remove a 10 kg pair**. The new sequence starts from the current bar and lists what comes off first.',
    ],
    live: 'Choose a consecutive barbell block from a saved routine. Confirm units, target loads, equipment and collar masses. Test a missing plate and an impossible target before lifting.',
    limits:
      'Supports one symmetric bar, up to 12 pairs and 60 targets. Mass inputs use up to four decimal places. The solver identifies bounded searches where a feasible plan has no optimality proof. Check real equipment and loading safety.',
  },
  'gravity-ledger': {
    category: 'Best Niche Solution',
    description:
      'A weighted pull-up has two useful numbers. Compare added resistance with total system load at the same rep count. Enter body mass for a workout to see the total and its ratio to body mass.',
    steps: [
      'Switch **System load** to **Added weight**. The best five-rep record changes from 110 kg to 30 kg.',
      'Return to **System load**, remove the latest weigh-in, then use **Add weigh-in** and save 80 kg.',
      'Select the first and last chart bars. At 30 kg added, system load rises from 100 to 110 kg. **Compare records** shows the separate bests.',
    ],
    live: 'Select a pull-up or dip variation, check the rep count, choose what Hevy weight means and confirm consistent unassisted technique. Add your own body mass for the selected visit.',
    limits:
      'Movement names may miss custom or non-English variants. Confirm each template and logging convention. Missing mass stays unknown. Entries are in memory and clear on reload.',
  },
  'missing-increment': {
    category: 'Best Insight',
    description:
      'A 2.5 kg jump is 33.3% on a 7.5 kg lateral raise and 3.1% on an 80 kg bench. The comparison links that difference to the lifter’s previous attempts and turns it into a measurable next-session experiment.',
    steps: [
      'Check the same 2.5 kg difference on both lifts and compare the two percentage calculations.',
      'Choose **All attempts** to see the strongest set per session at each load.',
      'Enter 16 for **Rep target** and choose **Make target card**. The target is 7.5 kg per hand for 16 reps.',
    ],
    live: 'Select one or two weighted exercises, confirm per-hand or total logging and enter the actual next available load. Check matching attempts and set a feasible rep or intermediate-load target.',
    limits:
      'The rack gap cannot establish the cause of a plateau. Working sets require a positive load and repetitions. Match the same unit convention. Displayed weights use two decimal places.',
  },
  'red-pen': {
    category: 'Best AI & Agents Project',
    description:
      'An on-device intent classifier turns a coaching note into proposed routine edits. The lifter resolves ambiguous names, checks the arithmetic, selects individual changes and reviews copies. An uncertain result pauses the queue for read-only reconciliation.',
    steps: [
      'Select **Fewer sets** and **Review edits**. The phrase “rows” requires clarification.',
      'Choose **Select all variations** and **Show changes**. Expand a calculation and toggle an individual edit off and back on.',
      'Choose **Review 2 copies**, check each proposed copy and choose **Confirm rehearsal**. Read the simulated results. This exercise creates nothing in Hevy.',
    ],
    live: 'With an approved test account, preview a small edit and verify both sides. Stop before confirmation unless authorized to create a real routine. Check both original and copy in Hevy. If uncertain, use Check saved copy and inspect Hevy before any further action.',
    limits:
      'The authored English classifier covers a small set of operations. It does not provide general coaching. Free-account routine capacity, conflicting titles or unsupported fields can block creation. There is no atomic protection against simultaneous edits in Hevy.',
  },
  'routine-proofreader': {
    category: 'Best Utility',
    description:
      'Review a routine before arriving at the gym. A diagnostic scan flags exact duplicates, incomplete targets and unexpectedly large jumps. Matching sets explain why a number deserves a second look, including a possible pounds-to-kilograms mix-up.',
    steps: [
      'Open **Unusual load** in Upper body A. Compare 80 kg with the 20–25 kg history.',
      'Expand **Inspect 6 source sets** and choose **Mark intentional**. Use **Dismissed** to restore the finding.',
      'Select Lower body B and choose **Scan routine**. Check the clean report and coverage.',
    ],
    live: 'Choose an existing routine and scan it. Inspect supporting rows. Structural checks remain available if there are too few comparable sessions for load checks.',
    limits:
      'Load comparisons require at least four recent matching workouts. Timed work, bodyweight targets and supersets receive conservative treatment. Rescanning resets dismissals. A clean result cannot guarantee correct programming.',
  },
  'first-dibs': {
    category: 'Best Insight',
    description:
      'Does the same lift feel different when it comes first? Pair session records with the same variation and weight, inspect the first working set, then plan a four-session order experiment with the same target effort.',
    steps: [
      'Choose **Pairing rules**. Check which sessions qualify. Choose **Back to pairs**.',
      'Open the first pair. Compare 11 and 8 reps at 30 kg, then inspect both dates.',
      'Choose **Plan a four-session test** and check the alternating blocks. Choose **Results** and switch to Cable Fly to see how sparse data limits the conclusion.',
    ],
    live: 'Choose a lift and confirm that logged order matches training order. Inspect eligible pairs or plan a prospective experiment if matches are scarce.',
    limits:
      'A deterministic nearest-date rule uses each visit at most once within 42 days. Repeated blocks or unclear superset order can disqualify a visit. Results describe an association and cannot isolate the effect of order.',
  },
  locolift: {
    category: 'Best Utility',
    description:
      'Two machines can look like one erratic training history. Switch gyms to recover the correct seat and attachment, separate performance by station and see a routine adapted to the available equipment without inventing equivalent loads.',
    steps: [
      'Choose **Combined** in Machine history. Compare the alternating loads, then switch to Summit Gym and choose **By gym**.',
      'Check the different setup and the unassigned visit. Use **Assign visits** to preview a change, confirm and undo it.',
      'Choose **Preview plan**. Pec Deck becomes Cable Fly, using only the replacement’s history at Summit Gym. Export a private plan if desired.',
    ],
    live: 'Use Edit gyms to label locations. Set the station, manually assign visits and switch gyms. Mark an unavailable station and choose a logged alternative. Save settings only on your own device.',
    limits:
      'One station per exercise template per gym, up to four gyms. No location lookup or machine conversion. Optional plaintext settings files contain private gym labels, assignments and workout IDs. Only matching visits can be restored.',
  },
  'moving-split': {
    category: 'Best Data Visualization',
    description:
      'Training that looks irregular on a weekly calendar can be a consistent program. Rearrange the same sessions into rotations, inspect breaks and correct the suggested labels without losing a workout.',
    steps: [
      'Start in **Weeks**. Switch to **Rotations** to see all 18 sessions organized into six complete cycles.',
      'Choose **Longest gap**. Inspect the six-day interval and matching exercise templates.',
      'Change the session label to Unclassified and save. Five cycles remain complete. Use **List** to open that session and restore the automatic label.',
    ],
    live: 'Set two to six phase names, a time zone and week start. Inspect suggested labels and correct ambiguous sessions. Compare counts in Weeks, Rotations and List.',
    limits:
      'Exercise overlap suggests a label, which can be wrong when phases share templates. Unknown visits and incomplete cycles stay visible. Manual corrections last for the open view.',
  },
}
