import { describe, expect, it } from 'vitest'
import * as fc from 'fast-check'
import { inUnit } from '../../packages/core/types'
import { atlas, indexHistory, ranges, validWindows } from './atlas'
import { sample } from './sample'

const sets = indexHistory(sample.workouts)[0].sets
const periods = ranges(sets, 8)
describe('observed strength frontier', () => {
  it('exposes both the matched-load gain and unchanged single', () => {
    const { matches, marks } = atlas(sets, periods)
    expect(marks.flatMap((m) => m.observations)).toHaveLength(96)
    expect(matches.find((m) => m.kg === 80)).toMatchObject({
      earlier: { reps: 6 },
      later: { reps: 10 },
      delta: 4,
    })
    expect(matches.find((m) => m.kg === 100)).toMatchObject({
      earlier: { reps: 1 },
      later: { reps: 1 },
      delta: 0,
    })
    expect(inUnit(matches.find((m) => m.kg === 80)!.kg, 'lb')).toBeCloseTo(176.37)
    expect(matches.some((m) => m.kg === 82.5)).toBe(false)
    expect(marks.some((m) => m.observations.length > 1)).toBe(true)
  })
  it('excludes warmups, missing values, malformed sets and duplicate sessions; separates variants', () => {
    const workout = structuredClone(sample.workouts[0])
    const ex = workout.exercises[0]
    const variant = { ...ex, exercise_template_id: 'other' }
    ex.sets.push(...[0, -1, Number.NaN, Infinity, 3.5, null].map((reps) => ({ ...ex.sets[1], reps })))
    ex.sets.push(...[0, -1, Number.NaN, Infinity, null].map((weight_kg) => ({ ...ex.sets[1], weight_kg })))
    workout.exercises = [ex, variant]
    const lifts = indexHistory([workout, workout])
    expect(lifts.map((l) => l.sets.length)).toEqual([3, 3])
    expect(indexHistory([])).toEqual([])
  })
  it('includes exact day boundaries, permits a missing period and rejects overlap', () => {
    const { earlier, later } = periods
    const days = [earlier.start, earlier.end, later.start, later.end]
    const { marks } = atlas(
      days.map((date) => ({ ...sets[0], date })),
      periods,
    )
    expect(marks.map((m) => m.observations.length)).toEqual([2, 2])
    expect(atlas([sets[0]], periods).matches).toHaveLength(0)
    expect(validWindows({ earlier, later: { ...later, start: earlier.end } })).toBe(false)
    expect(validWindows(ranges(sets, 0))).toBe(true)
  })
  it('agrees with pairwise dominance under arbitrary ties and outlier loads', () => {
    fc.assert(
      fc.property(
        fc.array(fc.tuple(fc.integer({ min: 1, max: 900 }), fc.integer({ min: 1, max: 30 }))),
        (pairs) => {
          const { marks } = atlas(
            pairs.map(([kg, reps]) => ({ ...sets[0], kg, reps })),
            periods,
          )
          for (const a of marks)
            expect(a.frontier).toBe(
              !marks.some((b) => b.kg >= a.kg && b.reps >= a.reps && (b.kg > a.kg || b.reps > a.reps)),
            )
        },
      ),
    )
  })
})
