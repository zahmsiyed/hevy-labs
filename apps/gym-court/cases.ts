import type { Workout } from '../../packages/core/types'

export const minutes = (w: Workout) => Math.round((Date.parse(w.end_time) - Date.parse(w.start_time)) / 60000)
const reps = (w: Workout) =>
  w.exercises
    .flatMap((e) => e.sets)
    .reduce((sum, s) => sum + (Number.isSafeInteger(s.reps) && Number(s.reps) > 0 ? Number(s.reps) : 0), 0)
const sets = (w: Workout) => w.exercises.reduce((n, e) => n + e.sets.length, 0)
export type Charge = {
  id: string
  title: string
  argument: string
  quip: string
  defense: string
  evidence: Workout[]
  sentence: string
}
export function docket(logs: Workout[], now: Date) {
  const recent = logs
    .filter(
      (w) =>
        Number.isFinite(Date.parse(w.start_time)) &&
        Date.parse(w.end_time) <= +now &&
        minutes(w) > 0 &&
        minutes(w) <= 480,
    )
    .sort((a, b) => Date.parse(b.start_time) - Date.parse(a.start_time) || a.id.localeCompare(b.id))
    .filter((w, i, arr) => arr.findIndex((v) => v.id === w.id) === i)
    .slice(0, 30)
  const cases: Charge[] = []
  const add = (
    id: string,
    title: string,
    argument: string,
    quip: string,
    evidence: Workout[],
    sentence: string,
  ) => {
    const w = evidence[0]
    const defense =
      sets(w) > 0
        ? `The defense submits ${sets(w)} recorded ${sets(w) === 1 ? 'set' : 'sets'} in “${w.title}”. That sounds suspiciously like training.`
        : `Your honor, “${w.title}” made it into the logbook. The paperwork alone deserves credit.`
    cases.push({ id, title, argument, quip, evidence, sentence, defense })
  }
  const quick = recent.find(
    (w) => /\b(quick|speedy|short|express|brief|fast)\b/i.test(w.title) && minutes(w) >= 60,
  )
  if (quick)
    add(
      'quick',
      'False advertising',
      `You called it “${quick.title}”. It lasted ${minutes(quick)} minutes.`,
      'The word “quick” has requested legal counsel.',
      [quick],
      'Rename your next quick workout “An afternoon at the gym.”',
    )
  const curls = recent.find((w) =>
    w.exercises.some((e) => /bicep|hammer curl|preacher curl/i.test(e.title) && e.sets.length >= 4),
  )
  if (curls) {
    const e = curls.exercises.find(
      (e) => /bicep|hammer curl|preacher curl/i.test(e.title) && e.sets.length >= 4,
    )!
    add(
      'curl',
      'Curl conspiracy',
      `You logged ${e.sets.length} sets of ${e.title} in one workout.`,
      'Your sleeves have filed a joint complaint.',
      [curls],
      'Give your sleeves a written apology.',
    )
  }
  const repeat = recent.find((w) => w.title.trim() && recent.filter((x) => x.title === w.title).length >= 2)
  if (repeat) {
    const matches = recent.filter((x) => x.title === repeat.title)
    add(
      'title',
      'Identity theft',
      `The exhibits show ${matches.length} workouts with the very same title, “${repeat.title}”.`,
      'Even movie sequels get a number.',
      matches,
      'Give the sequel a dramatic subtitle.',
    )
  }
  const century = recent.find((w) => reps(w) >= 100)
  if (century)
    add(
      'century',
      'Reckless counting',
      `You logged ${reps(century)} reps in “${century.title}” alone.`,
      'The court stenographer is asking for overtime.',
      [century],
      'Write a thank-you note to the number ten.',
    )
  const equal = recent
    .flatMap((w) => w.exercises.map((e) => ({ w, e })))
    .find(
      ({ e }) =>
        e.sets.length >= 3 &&
        e.sets.every(
          (s) =>
            s.reps !== null && s.reps > 0 && s.reps === e.sets[0].reps && s.weight_kg === e.sets[0].weight_kg,
        ),
    )
  if (equal) {
    const { w, e } = equal
    add(
      'carbon',
      'Copy and press',
      `Every one of your ${e.sets.length} sets of ${e.title} had ${e.sets[0].reps} reps.`,
      'The copy machine would like a spotter.',
      [w],
      'Teach the court how to be this consistent.',
    )
  }
  const opening = recent.find(
    (w) =>
      w.exercises[0] &&
      recent.filter((x) => x.exercises[0]?.exercise_template_id === w.exercises[0].exercise_template_id)
        .length >= 2,
  )
  if (opening) {
    const first = opening.exercises[0]
    const matches = recent.filter((w) => w.exercises[0]?.exercise_template_id === first.exercise_template_id)
    add(
      'first',
      'Playing favorites',
      `In these ${matches.length} workouts, ${first.title} always got top billing.`,
      'The supporting cast has unionized.',
      matches,
      'Give the rest of the cast a standing ovation.',
    )
  }
  if (!cases.length && recent.length) {
    const w = recent[0]
    add(
      'cameo',
      'Making a scene',
      `You put “${w.title}” on the record for ${minutes(w)} ${minutes(w) === 1 ? 'minute' : 'minutes'}.`,
      'And now the court has to make a whole case out of it.',
      [w],
      'Take a bow. The gallery insists.',
    )
  }
  // Rotate the lead charge every Monday, anchored to the week of the sample trial.
  const week = Math.floor((+now - Date.UTC(2026, 11, 21)) / 604800000)
  const offset = cases.length ? ((week % cases.length) + cases.length) % cases.length : 0
  return [...cases.slice(offset), ...cases.slice(0, offset)]
}
