import type { Exercise, LiftSet, Routine, Workout, SetType } from './types'

export function set(weight_kg: number | null, reps: number | null, type: SetType = 'normal'): LiftSet {
  return { index: 0, weight_kg, reps, type }
}
export function exercise(title: string, sets: LiftSet[], id = title): Exercise {
  return {
    title,
    exercise_template_id: id,
    index: 0,
    superset_id: null,
    sets: sets.map((s, index) => ({ ...s, index })),
  }
}
const ordered = (exercises: Exercise[]) => exercises.map((e, index) => ({ ...e, index }))
export function workout(
  id: string,
  date: string,
  title: string,
  exercises: Exercise[],
  minutes = 60,
): Workout {
  const start = new Date(date.length === 10 ? date + 'T17:00:00Z' : date)
  return {
    id,
    title,
    start_time: start.toISOString(),
    end_time: new Date(+start + minutes * 60000).toISOString(),
    exercises: ordered(exercises),
  }
}
export function routine(id: string, title: string, exercises: Exercise[]): Routine {
  return { id, title, exercises: ordered(exercises) }
}
