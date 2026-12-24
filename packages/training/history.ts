import type { Workout, Exercise, LiftSet } from '../core/types'

export interface Attempt {
  session: Workout
  exercise: Exercise
  set: LiftSet & { weight_kg: number; reps: number }
}
export function attempts(workouts: Workout[]): Attempt[] {
  const result: Attempt[] = []
  for (const session of workouts) {
    if (!Number.isFinite(Date.parse(session.start_time))) continue
    for (const exercise of session.exercises) {
      for (const set of exercise.sets) {
        const { weight_kg, reps } = set
        if (
          set.type === 'warmup' ||
          weight_kg === null ||
          !Number.isFinite(weight_kg) ||
          weight_kg < 0 ||
          !reps ||
          reps < 1 ||
          !Number.isSafeInteger(reps)
        )
          continue
        result.push({ session, exercise, set: { ...set, weight_kg, reps } })
      }
    }
  }
  return result.sort((a, b) => Date.parse(a.session.start_time) - Date.parse(b.session.start_time))
}
export function byExercise(records: Attempt[]) {
  const groups = new Map<string, Attempt[]>()
  for (const record of records) {
    const id = record.exercise.exercise_template_id
    if (!groups.has(id)) groups.set(id, [])
    groups.get(id)!.push(record)
  }
  return [...groups.values()].sort((a, b) => b.length - a.length)
}
export function shortDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}
