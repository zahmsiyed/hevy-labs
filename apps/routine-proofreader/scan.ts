import type { Routine, Exercise, LiftSet, Workout } from '../../packages/core/types'
import { toKg } from '../../packages/core/types'
import { orderedRange, positive, regularSets } from '../../packages/routines/validation'
import { attempts, type Attempt } from '../../packages/training/history'

export const checks = ['load', 'missing', 'duplicate'] as const
export type Check = (typeof checks)[number]
interface Base {
  key: string
  exercise: Exercise
}
export type Finding = Base &
  (
    | {
        kind: 'load'
        set: LiftSet
        recent: Attempt[]
        high: number
        low: number
        kg: number
        possiblePounds: boolean
      }
    | { kind: 'duplicate'; previous: Exercise }
    | { kind: 'missing'; set: LiftSet; unit: string; examples: number[] }
  )
export interface Scan {
  findings: Finding[]
  working: number
  eligible: Record<Check, number>
  coverage: { exercise: Exercise; assessable: number; rows: number; target: number; duplicate: boolean }[]
}

function repetitionTarget(s: LiftSet) {
  if (positive(s.reps)) return [s.reps, s.reps]
  if (orderedRange(s.rep_range) && positive(s.rep_range.start)) return [s.rep_range.start, s.rep_range.end]
  return null
}

function metric(s: LiftSet) {
  if (positive(s.duration_seconds)) return 'duration'
  if (positive(s.distance_meters)) return 'distance'
  if (positive(s.custom_metric)) return 'custom target'
  if (repetitionTarget(s)) return 'rep target'
  return null
}

function signature(exercise: Exercise) {
  // Only identical planned blocks count. Separate supersets and free-form sets
  // often repeat on purpose and cannot be assessed from identity alone.
  if (
    exercise.superset_id != null ||
    !exercise.sets.length ||
    exercise.sets.some((s) => s.type !== 'normal' || !positive(s.weight_kg) || metric(s) !== 'rep target')
  )
    return null
  return JSON.stringify([
    exercise.exercise_template_id,
    exercise.rest_seconds,
    exercise.sets.map((s) => [
      s.type,
      s.weight_kg,
      s.reps,
      s.rep_range?.start,
      s.rep_range?.end,
      s.rpe,
      s.duration_seconds,
      s.distance_meters,
      s.custom_metric,
    ]),
  ])
}

function history(workouts: Workout[]) {
  const index = new Map<string, Attempt[]>()
  for (const a of attempts(workouts).reverse()) {
    if (
      a.exercise.superset_id != null ||
      a.set.type !== 'normal' ||
      !positive(a.set.weight_kg) ||
      metric(a.set) !== 'rep target' ||
      Date.parse(a.session.end_time) < Date.parse(a.session.start_time) ||
      !Number.isFinite(Date.parse(a.session.end_time))
    )
      continue
    const id = a.exercise.exercise_template_id
    const list = index.get(id) ?? []
    list.push(a)
    index.set(id, list)
  }
  return index
}
function matches(logs: Attempt[], set: LiftSet) {
  const repTarget = repetitionTarget(set)
  if (!positive(set.weight_kg) || metric(set) !== 'rep target' || !repTarget) return []
  const [min, max] = repTarget
  const matched = new Map<string, Attempt>()
  for (const a of logs) {
    if (a.set.reps < min || a.set.reps > max) continue
    const id = a.session.id
    const prev = matched.get(id)
    if (!prev || prev.set.weight_kg < a.set.weight_kg) matched.set(id, a)
  }
  // A session contributes at most one conservative baseline, its highest load.
  return [...matched.values()].slice(0, 6)
}

export function scan(routine: Routine, workouts: Workout[]): Scan {
  const records = history(workouts)
  const findings: Finding[] = []
  const existing = new Map<string, Exercise>()
  const eligible = { duplicate: 0, missing: 0, load: 0 }
  let working = 0
  const coverage = routine.exercises.map((exercise) => {
    const sets = regularSets(exercise)
    working += sets.length
    const row = { exercise, assessable: 0, rows: sets.length, target: 0, duplicate: false }
    if (exercise.superset_id != null) return row
    const key = String(exercise.index)
    const signatureKey = signature(exercise)
    if (signatureKey) {
      eligible.duplicate++
      row.duplicate = true
      const previous = existing.get(signatureKey)
      if (previous) findings.push({ key: key + '-duplicate', kind: 'duplicate', exercise, previous })
      else existing.set(signatureKey, exercise)
    }

    const targets = sets.filter((s) => metric(s))
    const unit = targets.length ? metric(targets[0]) : null
    const known = targets.length >= 2 && targets.every((s) => metric(s) === unit)
    for (const set of sets) {
      const target = metric(set)
      // Missing targets require consistent evidence from this very block.
      if (target || known) {
        row.target++
        eligible.missing++
      }
      if (!target && known && unit) {
        findings.push({
          key: key + '-missing-' + set.index,
          kind: 'missing',
          exercise,
          set,
          unit,
          examples: targets.map((s) => s.index),
        })
        continue
      }
      if (!positive(set.weight_kg)) continue
      const recent = matches(records.get(exercise.exercise_template_id) ?? [], set)
      if (recent.length < 4) continue
      row.assessable++
      eligible.load++
      const weights = recent.map((a) => a.set.weight_kg)
      const low = Math.min(...weights),
        high = Math.max(...weights)
      const kg = set.weight_kg
      const converted = toKg(kg, 'lb')
      const possiblePounds = converted >= low * 0.95 && converted <= high * 1.05
      if (kg >= high * 2 || (possiblePounds && kg >= high * 1.75)) {
        findings.push({
          key: key + '-load-' + set.index,
          kind: 'load',
          exercise,
          set,
          recent,
          high,
          low,
          kg,
          possiblePounds,
        })
      }
    }
    return row
  })
  return { working, eligible, findings, coverage }
}
