import type { Exercise, Workout } from '../../packages/core/types'

export interface Visit {
  session: Workout
  time: number
  position: number
  load: number
  reps: number
  rpe?: number | null
}
export interface Lift {
  key: string
  title: string
  visits: Visit[]
  skipped: number
}

const variant = (exercise: Exercise) =>
  JSON.stringify([exercise.exercise_template_id, exercise.title.trim().toLowerCase()])

function readVisit(session: Workout, exercise: Exercise, position: number): Visit | undefined {
  const time = Date.parse(session.start_time)
  if (!Number.isFinite(time)) return
  // Never substitute a later set when the actual first working set is incomplete.
  const first = exercise.sets.find((s) => s.type !== 'warmup')
  if (!first || first.type !== 'normal' || exercise.sets.some((s, i) => s.index !== i)) return
  const { weight_kg: load, reps, rpe } = first
  if (
    load == null ||
    !Number.isFinite(load) ||
    load <= 0 ||
    reps == null ||
    !Number.isSafeInteger(reps) ||
    reps <= 0
  )
    return
  return { session, time, position, reps, load, rpe }
}

const byId = (a: string, b: string) => (a === b ? 0 : a < b ? -1 : 1)
const byDate = (a: Visit, b: Visit) => a.time - b.time || byId(a.session.id, b.session.id)
export function collect(workouts: Workout[]): Lift[] {
  const lifts = new Map<string, Lift>()
  const seen = new Set<string>()
  for (const session of workouts) {
    if (seen.has(session.id)) continue
    seen.add(session.id)
    const keys = session.exercises.map(variant)
    const inSession = new Map<string, number>()
    for (const key of keys) inSession.set(key, (inSession.get(key) ?? 0) + 1)
    let clearOrder = true
    let position = 0
    session.exercises.forEach((exercise, i) => {
      if (exercise.superset_id != null || exercise.index !== i) clearOrder = false
      // Positions count working exercises. A placeholder or a dedicated
      // warm-up block cannot make a lift a third-position performance.
      if (exercise.sets.some((set) => set.type !== 'warmup')) position++
      const key = keys[i]
      const blocks = inSession.get(key)
      if (!exercise.exercise_template_id || !exercise.title.trim() || !blocks) return
      inSession.delete(key)
      const lift: Lift = lifts.get(key) ?? { key, title: exercise.title, visits: [], skipped: 0 }
      const visit = blocks === 1 && clearOrder ? readVisit(session, exercise, position) : undefined
      if (visit) lift.visits.push(visit)
      else lift.skipped += 1
      lifts.set(key, lift)
    })
  }
  const results = [...lifts.values()]
  const names = new Map<string, Lift[]>()
  for (const lift of results) {
    lift.visits.sort(byDate)
    const title = lift.title.trim().toLowerCase()
    const variants = names.get(title) ?? []
    variants.push(lift)
    names.set(title, variants)
  }
  // Distinguish equally named templates even when their pair counts change.
  for (const variants of names.values()) {
    if (variants.length > 1)
      variants
        .sort((a, b) => byId(a.key, b.key))
        .forEach((lift, i) => {
          lift.title += ' · variant ' + (i + 1)
        })
  }
  const counts = new Map(results.map((lift) => [lift, match(lift.visits).length]))
  return results.sort(
    (a, b) =>
      counts.get(b)! - counts.get(a)! || b.visits.length - a.visits.length || a.title.localeCompare(b.title),
  )
}

const day = 86_400_000
export const limit = 42
export const threshold = 4
export type Pair = { early: Visit; late: Visit; difference: number; distance: number }
export function match(visits: Visit[]): Pair[] {
  const late = visits.filter((v) => v.position >= 3)
  const candidates: Pair[] = []
  for (const a of visits) {
    if (a.position !== 1) continue
    for (const b of late) {
      const distance = Math.abs(a.time - b.time) / day
      if (a.load === b.load && a.session.id !== b.session.id && distance <= limit) {
        candidates.push({ early: a, late: b, distance, difference: a.reps - b.reps })
      }
    }
  }
  // Greedy global nearest-neighbor matching. Resolve ties without looking at reps.
  candidates.sort(
    (a, b) =>
      a.distance - b.distance ||
      a.early.time - b.early.time ||
      a.late.time - b.late.time ||
      byDate(a.early, b.early) ||
      byDate(a.late, b.late),
  )
  const used = new Set<string>()
  return candidates
    .filter(({ early, late }) => {
      if (used.has(early.session.id) || used.has(late.session.id)) return false
      used.add(early.session.id)
      used.add(late.session.id)
      return true
    })
    .sort((a, b) => Math.max(b.early.time, b.late.time) - Math.max(a.early.time, a.late.time))
}
export function pairedMedian(pairs: Pair[]) {
  if (!pairs.length) return null
  const diffs = pairs.map((p) => p.difference).sort((a, b) => a - b)
  const middle = Math.floor(diffs.length / 2)
  return pairs.length % 2 ? diffs[middle] : (diffs[middle - 1] + diffs[middle]) / 2
}

export function isoDay(time: number) {
  const d = new Date(time)
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
}
export const order = ['First', 'Third or later', 'Third or later', 'First'] as const
export function trial(visits: Visit[], start: string, kg: number) {
  const attempts = start ? visits.filter((v) => isoDay(v.time) >= start && v.load === kg).slice(0, 4) : []
  const valid = attempts.every((v, i) => (order[i] === 'First' ? v.position === 1 : v.position >= 3))
  const difference =
    valid && attempts.length === 4
      ? (attempts[0].reps + attempts[3].reps - attempts[1].reps - attempts[2].reps) / 2
      : null
  return { attempts, valid, difference }
}
