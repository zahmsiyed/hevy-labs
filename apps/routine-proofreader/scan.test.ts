import { expect, it } from 'vitest'
import { sample } from './sample'
import { scan } from './scan'
import type { Exercise } from '../../packages/core/types'

const [upper, lower] = sample.routines
const { workouts } = sample
const first = upper.exercises[0]
it('finds the 80 kg row and cites six distinct sessions, missing target and exact duplicate', () => {
  const original = structuredClone(sample)
  const report = scan(upper, workouts)
  expect(report.findings.map((f) => f.kind)).toEqual(['load', 'missing', 'duplicate'])
  const [heavy, missing, repeated] = report.findings
  expect(heavy).toMatchObject({ kg: 80, low: 20, high: 25, possiblePounds: false, set: { index: 1 } })
  expect(heavy.kind === 'load' && new Set(heavy.recent.map((a) => a.session.id)).size).toBe(6)
  expect(missing).toMatchObject({ set: { index: 2 }, unit: 'rep target' })
  expect(repeated).toMatchObject({ exercise: { index: 4 }, previous: { index: 3 } })
  expect(report.working).toBe(21)
  expect(report.eligible).toEqual({ missing: 21, load: 14, duplicate: 4 })
  expect(sample).toEqual(original)
})

function audit(exercises: Exercise[]) {
  return scan({ ...upper, exercises }, workouts).findings
}
it('keeps a clean scan meaningful and distinguishes a sparse history', () => {
  expect(scan(lower, workouts).findings).toEqual([])
  expect(scan(upper, []).findings.map((f) => f.kind)).toEqual(['missing', 'duplicate'])
  expect(scan(upper, workouts.slice(0, 3)).eligible.load).toBe(0)
  expect(scan(upper, Array(6).fill(workouts[0])).eligible.load).toBe(0)
  expect(scan({ ...lower, exercises: [] }, []).findings).toEqual([])
})
it('compares positive regular sets with matching IDs and rep targets only', () => {
  for (const e of [
    { ...first, exercise_template_id: 'separate' },
    { ...first, superset_id: 0 },
    { ...first, sets: first.sets.map((s) => ({ ...s, reps: 6 })) },
    { ...first, sets: first.sets.map((s) => ({ ...s, weight_kg: 0 })) },
    { ...first, sets: first.sets.map((s) => ({ ...s, weight_kg: null })) },
    { ...first, sets: first.sets.map((s) => ({ ...s, type: 'warmup' as const })) },
    { ...first, sets: first.sets.map((s) => ({ ...s, type: 'dropset' as const })) },
    { ...first, sets: first.sets.map((s) => ({ ...s, duration_seconds: 60, reps: null })) },
    { ...first, sets: first.sets.map((s) => ({ ...s, weight_kg: 22.5 })) },
  ])
    expect(audit([e])).toEqual([])
  const range = {
    ...first,
    sets: first.sets.map((s) => ({ ...s, reps: null, rep_range: { start: 7, end: 10 } })),
  }
  expect(audit([range])[0]).toMatchObject({ kind: 'load' })
})
it('does not treat back-offs, different targets, timed sets or supersets as duplicates', () => {
  const curl = upper.exercises[3]
  const e = { ...curl, index: 4, sets: curl.sets.map((s) => ({ ...s, weight_kg: 10 })) }
  expect(audit([curl, e])).toEqual([])
  expect(audit([curl, { ...curl, index: 4, superset_id: 0 }])).toEqual([])
  expect(audit([curl, { ...curl, index: 4, rest_seconds: 120 }])).toEqual([])
  const timed = upper.exercises[5],
    body = upper.exercises[6]
  expect(audit([timed, body, { ...timed, index: 7 }, { ...body, index: 8 }])).toEqual([])
})
it('recognizes a unit mismatch only when the converted value is near prior weights', () => {
  const e = structuredClone(first)
  e.sets[1].weight_kg = 50
  expect(audit([e])[0]).toMatchObject({ kind: 'load', possiblePounds: true })
})
it('requires consistent metrics and at least two reference sets for a missing target', () => {
  const e = structuredClone(upper.exercises[5])
  e.sets[1].duration_seconds = null
  expect(audit([e])[0]).toMatchObject({ kind: 'missing', unit: 'duration' })
  e.sets[0].duration_seconds = null
  expect(audit([e])).toEqual([])
  e.sets[0].distance_meters = 10
  expect(audit([e])).toEqual([])
})
