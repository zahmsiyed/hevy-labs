import type { Workout } from '../../packages/core/types'

export type Period = 'earlier' | 'later'
export interface Observation {
  workout: Workout
  exercise: number
  ordinal: number
  date: string
  kg: number
  reps: number
  kind: string
}
export interface Lift {
  id: string
  title: string
  sets: Observation[]
}
export interface Window {
  start: string
  end: string
}
export type Periods = Record<Period, Window>
export interface Marker {
  kg: number
  reps: number
  period: Period
  observations: Observation[]
  frontier: boolean
}

// Compare local calendar days rather than elapsed milliseconds across DST changes.
export function calendarDay(d: Date) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
}

export function indexHistory(workouts: Workout[]): Lift[] {
  const lifts = new Map<string, Lift>()
  const seen = new Set<string>()
  const recent = [...workouts].sort((a, b) => Date.parse(b.start_time) - Date.parse(a.start_time))
  for (const workout of recent) {
    const start = new Date(workout.start_time)
    if (!isFinite(start.getTime()) || seen.has(workout.id)) continue
    seen.add(workout.id)
    const date = calendarDay(start)
    for (const [exercise, ex] of workout.exercises.entries()) {
      const id = ex.exercise_template_id
      if (!id) continue
      for (const [ordinal, set] of ex.sets.entries()) {
        const { weight_kg: kg, reps } = set
        if (
          !['normal', 'dropset', 'failure'].includes(set.type) ||
          kg == null ||
          !Number.isFinite(kg) ||
          kg <= 0 ||
          reps == null ||
          !Number.isSafeInteger(reps) ||
          reps <= 0
        )
          continue
        const lift = lifts.get(id) ?? { id, title: ex.title, sets: [] as Observation[] }
        lift.sets.push({ workout, exercise, ordinal, date, kg, reps, kind: set.type })
        lifts.set(id, lift)
      }
    }
  }
  return [...lifts.values()].sort((a, b) => b.sets.length - a.sets.length)
}

function offset(day: string, delta: number) {
  const date = new Date(day + 'T12:00:00')
  date.setDate(date.getDate() + delta)
  return calendarDay(date)
}

export function ranges(sets: Observation[], weeks: number): Periods {
  const end = sets[0].date
  const days =
    weeks * 7 ||
    Math.max(1, Math.ceil((Date.parse(end) - Date.parse(sets.at(-1)!.date) + 86400000) / 172800000))
  return {
    earlier: { start: offset(end, -2 * days + 1), end: offset(end, -days) },
    later: { start: offset(end, 1 - days), end },
  }
}

export function validWindows({ earlier, later }: Periods) {
  return (
    !!earlier.start &&
    !!later.start &&
    !!earlier.end &&
    !!later.end &&
    earlier.start <= earlier.end &&
    earlier.end < later.start &&
    later.start <= later.end
  )
}

export function atlas(sets: Observation[], periods: Periods) {
  const marks: Marker[] = []
  const best: Record<Period, Map<number, Marker>> = { earlier: new Map(), later: new Map() }
  for (const period of ['earlier', 'later'] as const) {
    const { start, end } = periods[period]
    const unique = new Map<string, Marker>()
    for (const set of sets) {
      if (set.date < start || set.date > end) continue
      const key = [set.kg, set.reps].join(',')
      const marker = unique.get(key) ?? {
        kg: set.kg,
        reps: set.reps,
        period,
        observations: [] as Observation[],
        frontier: false,
      }
      marker.observations.push(set)
      unique.set(key, marker)
    }
    // Descending load, then repetitions: the running maximum strictly dominates
    // every subsequent point with equal or fewer reps. Keep ties as sources.
    let record = 0
    for (const mark of [...unique.values()].sort((a, b) => b.kg - a.kg || b.reps - a.reps)) {
      if (!best[period].has(mark.kg)) best[period].set(mark.kg, mark)
      if (mark.reps > record) {
        record = mark.reps
        mark.frontier = true
      }
      marks.push(mark)
    }
  }
  const matches = [...best.earlier.values()]
    .flatMap((earlier) => {
      const later = best.later.get(earlier.kg)
      return later ? [{ earlier, later, kg: earlier.kg, delta: later.reps - earlier.reps }] : []
    })
    .reverse()
  return { marks, best, matches }
}
export type Match = ReturnType<typeof atlas>['matches'][number]
