import { describe, it, expect } from 'vitest'
import * as fc from 'fast-check'
import { buildTimeline, EXTRA, interval, parseLabels, UNKNOWN } from './rotation'
import { sample } from './sample'

const prefs = { labels: ['Push', 'Pull', 'Legs'], start: 1, zone: 'America/Los_Angeles' }
const { workouts } = sample
describe('chronological rotations', () => {
  it('reassembles the five sample weeks into six complete cycles and explains the gap', () => {
    const plan = buildTimeline([...workouts].reverse(), prefs, new Map())
    expect(plan.weeks).toHaveLength(5)
    expect(plan.cycles).toHaveLength(6)
    expect(plan.cycles.every((row) => row.slots.every(Boolean))).toBe(true)
    expect(plan.longest?.label).toBe(2)
    expect(plan.longest?.reason).toContain('3 of 3')
    expect(interval(plan.entries, plan.longest!)).toEqual(6 * 86400000)
  })
  it('keeps duplicate phases, unclassified and extra sessions, leaves missing phases open', () => {
    const plan = buildTimeline(
      workouts.slice(0, 6),
      prefs,
      new Map([
        ['split-0', UNKNOWN],
        ['split-2', 1],
        ['split-4', EXTRA],
      ]),
    )
    expect(plan.cycles).toHaveLength(2)
    expect(plan.cycles[0].extras.map((e) => e.extra)).toEqual([false, true])
    expect(plan.cycles[1].slots[1]).toBeNull()
    expect(plan.cycles[1].extras[0].label).toBe(EXTRA)
  })
  it('handles DST fallback, month and week boundaries without inventing elapsed time', () => {
    const dates = [
      '2026-11-01T06:00:00Z',
      '2026-11-01T08:30:00Z',
      '2026-11-01T09:30:00Z',
      '2026-11-02T08:00:00Z',
    ]
    const inputs = dates.map((start_time, i) => ({ ...workouts[i], start_time }))
    const local = buildTimeline(inputs, prefs, new Map())
    expect(local.weeks[0].days.map((d) => d.length)).toEqual([0, 0, 0, 0, 0, 1, 2])
    expect(local.weeks[1].days[0]).toHaveLength(1)
    expect(interval(local.entries, local.entries[2])).toBe(3600000)
    expect(buildTimeline(inputs, { ...prefs, zone: 'UTC', start: 0 }, new Map()).weeks).toHaveLength(1)
  })
  it('declines equally strong overlap across different phases and honors manual correction', () => {
    const items = [
      workouts[0],
      { ...workouts[0], id: 'b', title: 'Legs' },
      { ...workouts[0], id: 'c', title: 'Morning' },
    ]
    expect(buildTimeline(items, prefs, new Map()).entries.find((e) => e.workout.id === 'c')?.label).toBe(
      UNKNOWN,
    )
    expect(
      buildTimeline(items, prefs, new Map([['c', 1]])).entries.find((e) => e.workout.id === 'c')?.label,
    ).toBe(1)
    expect(parseLabels('Push, push')).toBeNull()
    expect(parseLabels(' A , B ')).toEqual(['A', 'B'])
  })
  it('preserves exactly one instance of every input ID across arbitrary phase sequences', () => {
    fc.assert(
      fc.property(fc.array(fc.integer({ min: -2, max: 2 }), { maxLength: 60 }), (labels) => {
        const inputs = labels.map((_, i) => ({ ...workouts[0], id: String(i) }))
        const plan = buildTimeline(inputs, prefs, new Map(labels.map((label, i) => [String(i), label])))
        const ids = inputs.map((w) => w.id).sort()
        expect(
          plan.weeks
            .flatMap((w) => w.days.flat())
            .map((e) => e.workout.id)
            .sort(),
        ).toEqual(ids)
        expect(
          plan.cycles
            .flatMap((c) => [...c.slots, ...c.extras])
            .filter((e) => e !== null)
            .map((e) => e.workout.id)
            .sort(),
        ).toEqual(ids)
      }),
    )
  })
})
