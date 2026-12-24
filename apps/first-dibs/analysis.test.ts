import { describe, expect, it } from 'vitest'
import * as fc from 'fast-check'
import { exercise, set, workout } from '../../packages/core/fixtures'
import { collect, isoDay, match, pairedMedian, trial, type Visit } from './analysis'
import { sample } from './sample'

function visit(id: string, position: number, date: number, reps = 10, load = 50): Visit {
  const time = Date.UTC(2026, 5, 1) + date * 86400000
  const session = workout(id, new Date(time).toISOString(), 'Test', [])
  return { session, time, position, reps, load }
}
describe('First Dibs', () => {
  it('uses the first normal working set at equal load and ignores warm-ups', () => {
    const lifts = collect(sample.workouts)
    const pairs = match(lifts[0].visits)
    expect(lifts[0].title).toBe('Incline dumbbell press')
    expect(pairs).toHaveLength(8)
    expect(pairedMedian(pairs)).toBe(2)
    expect(pairs.some((p) => p.difference < 0)).toBe(true)
    expect(pairs.every((p) => p.early.load === p.late.load && p.early.load >= 25)).toBe(true)
  })
  it('separates variants, ambiguous supersets, duplicate sessions, incomplete data and repeated exercise blocks', () => {
    const lift = exercise('Press', [set(40, 6)], 'press')
    const group = [
      [lift],
      [{ ...lift, title: 'Press (machine)' }],
      [{ ...lift, superset_id: 0 }],
      [lift, lift],
      [exercise('Press', [set(null, 9), set(40, 8)], 'press')],
      [exercise('Press', [set(20, 10, 'warmup'), set(40, 7, 'failure')], 'press')],
    ].map((exercises, i) => workout('w' + i, '2026-01-01', 'A', exercises))
    const results = collect([...group, group[0]])
    expect(results).toHaveLength(2)
    expect(results[0].visits).toHaveLength(1)
    expect(results[0].skipped).toBe(4)
    expect(collect([])).toEqual([])
  })
  it('uses the nearest unused visit with deterministic ties at the 42-day boundary', () => {
    const steps = [visit('a', 1, 1), visit('b', 1, 42), visit('c', 3, 43), visit('d', 3, 41)]
    const pairs = match(steps)
    expect(pairs.map((p) => p.late.session.id)).toEqual(['c', 'd'])
    expect(match(steps.reverse())).toEqual(pairs)
    expect(match([visit('a', 1, 0), visit('b', 3, 43), visit('c', 2, 1), visit('d', 4, 1, 2, 50.1)])).toEqual(
      [],
    )
    expect(pairedMedian([])).toBeNull()
  })
  it('keeps equally named templates distinct and excludes prior supersets', () => {
    const first = exercise('Press', [set(25, 8)], 'a')
    const other = exercise('Press', [set(25, 10)], 'b')
    const fly = exercise('Fly', [set(10, 5)], 'fly')
    const row = exercise('Row', [set(10, 5)], 'row')
    const logs = [
      workout('one', '2026-01-01', 'A', [first]),
      workout('two', '2026-01-02', 'B', [fly, row, other]),
      workout('three', '2026-01-03', 'C', [{ ...fly, superset_id: 1 }, { ...row, superset_id: 1 }, first]),
    ]
    const press = (records: typeof logs) => collect(records).filter((l) => l.title.startsWith('Press'))
    const lifts = press(logs)
    expect(lifts).toEqual(press(logs.slice().reverse()))
    expect(lifts.map((l) => l.title)).toEqual(['Press · variant 1', 'Press · variant 2'])
    expect(lifts.flatMap((l) => match(l.visits))).toEqual([])
    expect(lifts[0].skipped).toBe(1)
  })
  it('uses the median of paired differences even when the marginal median difference disagrees', () => {
    const pairs = match([
      visit('a', 1, 0, 10),
      visit('b', 3, 1, 9),
      visit('c', 1, 4, 8),
      visit('d', 3, 5, 6),
      visit('e', 1, 8, 14),
      visit('f', 3, 9, 8),
    ])
    expect(pairedMedian(pairs)).toBe(2)
    expect(pairedMedian(pairs.slice(1))).toBe(1.5)
  })
  it('never reuses either source in randomized histories', () => {
    fc.assert(
      fc.property(
        fc.array(fc.tuple(fc.integer({ min: 1, max: 4 }), fc.nat(70), fc.nat(3)), { maxLength: 60 }),
        (rows) => {
          const values = rows.map(([position, day, offset], i) =>
            visit('id' + i, position, day, 8, 10 + offset),
          )
          const pairs = match(values)
          expect(new Set(pairs.flatMap((p) => [p.early.session.id, p.late.session.id])).size).toBe(
            2 * pairs.length,
          )
          expect(
            pairs.every(
              (p) =>
                p.early.load === p.late.load &&
                p.distance <= 42 &&
                p.early.position === 1 &&
                p.late.position >= 3,
            ),
          ).toBe(true)
        },
      ),
    )
  })
  it('reviews A-B-B-A at one recorded load and refuses early or out-of-order comparisons', () => {
    const visits = collect(sample.workouts)[0].visits
    const start = isoDay(visits[0].time)
    expect(trial(visits, start, 25).difference).toBe(1.5)
    expect(trial(visits, isoDay(visits[1].time), 25).valid).toBe(false)
    expect(trial(visits.slice(0, 3), start, 25).difference).toBeNull()
    expect(trial(visits, '', 25).difference).toBeNull()
  })
})
