import type { AppId } from './catalog'

// Each API description also stands alone in the product's review packet.
const connection =
  'Hevy sign-in uses GET /oauth/authorize and POST /api/token. The server keeps sign-in state for 10 minutes, request counts for five minutes and an encrypted grant and app-specific account reference for up to 24 hours.'
const sets =
  'Records include IDs and titles, exercise template IDs, exercise and set order, supersets, rest times, set types, weights, reps, rep ranges, effort ratings, durations, distances and custom metrics when present.'
const workouts = 'With read-workout, GET /v1/workouts retrieves up to 400 workouts with start and end times.'
const routines = 'With read-routine, GET /v1/routines retrieves up to 200 routines.'

function readOnly(access: string, purpose: string) {
  return [access, purpose, sets, 'Training records stay in memory. Access is read-only.', connection].join(
    ' ',
  )
}

export const disclosures: Record<AppId, { api: string; privacy: string }> = {
  'gym-court': {
    api: readOnly(
      'With read-workout, GET /v1/workouts retrieves up to 30 workouts with start and end times.',
      'Gym Court uses workout names, duration, opening exercises, repeated movements, set counts, weights and reps to create a case and show its source workouts.',
    ),
    privacy:
      'Your browser turns recent workouts into a mock trial. The exhibits can show workout names, dates, exercises and reps. Your cases and verdicts stay in the open page and disappear when you reload or close it.',
  },
  'rep-atlas': {
    api: readOnly(
      workouts,
      'Rep Atlas groups working sets by exercise template and date, compares recorded weights and reps across two periods and links each point to its workout and set.',
    ),
    privacy:
      'Your browser compares the lift and dates you choose. A chart point can reveal the workout title, date, set number, weight and reps behind it. Reloading or closing the page clears your selections and chart.',
  },
  'pit-stop': {
    api: readOnly(
      routines,
      'Pit Stop takes the exercise names, ordered set types, weights and reps from the selected routine block to plan plate changes for one bar.',
    ),
    privacy:
      'Your browser combines routine targets with the bar, collars and plates you enter. Target edits, available plates and loading progress stay in the open page. Reloading or closing it clears those changes. Your Hevy routine stays as saved.',
  },
  'gravity-ledger': {
    api: readOnly(
      workouts,
      'Gravity Ledger identifies pull-ups and dips by exercise name and template, then compares the heaviest sets at the selected rep count by workout. You supply body mass for each session. The app requests no body measurements from Hevy.',
    ),
    privacy:
      'Body mass is optional. Your browser pairs each entry with its workout to calculate added weight, total load and load relative to body mass. You can remove an entry or clear all entries by reloading or closing the page. Body mass stays on your device.',
  },
  'missing-increment': {
    api: readOnly(
      workouts,
      'The Missing Increment groups sets by exercise template and uses the best rep count per workout at each selected weight. Workout dates and exercise names identify attempts. The weights you enter determine the percentage jump.',
    ),
    privacy:
      'Your browser compares the weights you enter with your logged attempts. The available weights, per-hand setting and target card stay in the open page. Reloading or closing it clears them. Choosing a target leaves your Hevy records unchanged.',
  },
  'red-pen': {
    api: [
      'The modify-routine scope includes reads. GET /v1/routines lists up to 200 routines for review and duplicate checks. GET /v1/routines/{routineId} checks the original and verifies the saved copy.',
      'Red Pen reads routine IDs, titles, folders, timestamps and notes, exercise names and template IDs, pinned notes, rest times, supersets and ordered set targets. It rejects unsupported targets such as effort ratings.',
      'When saving is enabled, each confirmed copy uses POST /v1/routines with a new title, the original folder ID, notes, exercise templates, superset IDs, rest times, pinned notes and ordered set types, weights, reps, ranges, distances, durations and custom metrics. Originals stay unchanged.',
      'The server processes routines in memory and keeps hashed copy receipts for up to 24 hours to prevent duplicates. Checking a save compares the approved plan, receipt and Hevy records without creating another copy.',
      connection,
    ].join(' '),
    privacy:
      'An AI model in your browser interprets your instructions. Your wording stays in the page and we never train on your data. Saving a copy or checking a save sends the original routine, approved edits and rounding step to our server. We keep a receipt for up to 24 hours to prevent duplicates. Copies remain in Hevy after disconnecting. Downloaded previews include routine details and notes. Delete them separately.',
  },
  'routine-proofreader': {
    api: readOnly(
      routines + ' ' + workouts,
      'Routine Proofreader checks ordered targets, rest and exercise templates for missing values and repeated blocks. It compares a planned load with the heaviest matching set in each of up to six recent workouts and shows the source dates and sets.',
    ),
    privacy:
      'Your browser checks a routine against its own targets and your recent workouts. Findings can show routine names, workout titles, dates, weights and reps. Dismissing a finding affects only this view. Reloading or closing the page clears the report and dismissals.',
  },
  'first-dibs': {
    api: readOnly(
      workouts,
      'First Dibs uses workout dates, exercise names, template IDs, order and supersets to pair first working sets at equal weight. It compares reps, displays logged effort and checks later sessions against a four-session plan.',
    ),
    privacy:
      'Your browser uses the exercise order you confirm to compare sets. Reloading or closing the page clears your choices. An optional text download contains the lift, start date, weight, effort target and planned order. Delete the file separately when you no longer need it.',
  },
  locolift: {
    api: readOnly(
      routines + ' ' + workouts,
      'LocoLift uses routine titles and exercise order to preview alternatives. It matches workout IDs, dates, exercise templates and weighted sets to your manual gym assignments to show each session’s heaviest working weight at that gym.',
    ),
    privacy:
      'You assign workouts to gyms yourself. LocoLift never requests GPS. Gym labels, station settings and assignments stay in the page until reload or close. Optional settings files include workout and exercise IDs and restore locally. Downloaded plans can include gym names, equipment, dates and loads. Keep both files private and delete them separately.',
  },
  'moving-split': {
    api: readOnly(
      workouts,
      'The Moving Split uses workout IDs, titles, start times and shared exercise templates to suggest phases, group sessions by week or rotation and measure gaps. Each source view shows the workout title, time and exercise names.',
    ),
    privacy:
      'Your browser uses workout titles and shared exercises to suggest training phases. Your phase names, week start, time zone and corrections affect only this view. Reloading or closing the page clears them and leaves your Hevy history unchanged.',
  },
}
