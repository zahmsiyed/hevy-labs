import { it, expect } from 'vitest'
import { sample } from './sample'
import { adapted, history, sampleGyms, tagVisits } from './history'
it('preserves unknowns, same-day visits, corrections and undo input', () => {
  const a = sample.workouts[0],
    b = { ...sample.workouts[1], start_time: a.start_time }
  const tags = tagVisits({}, [a.id], 0)
  expect(history([a, b], tags, 'Leg Press').map((p) => p.gym)).toEqual([0, null])
  const changed = tagVisits(tags, [b.id], 1)
  expect(history([a, b], changed, 'Leg Press').map((p) => p.gym)).toEqual([0, 1])
  expect(tagVisits(changed, [b.id], null)).toEqual(tags)
  expect(tags).toEqual({ [a.id]: 0 })
})
it('only uses loads recorded at the selected gym for this machine or explicit alternative', () => {
  const tags = { 'visit-0': 0, 'visit-1': 1 }
  const result = adapted(sampleGyms[1], 1, ['Leg Press', 'Pec Deck'], sample.workouts, tags)
  expect(result[0].last?.kg).toBe(120)
  expect(result[1].target).toBe('Cable Fly')
  expect(result[1].last?.kg).toBe(15)
  expect(adapted(sampleGyms[0], 0, ['Leg Press'], sample.workouts, {})[0].last).toBeUndefined()
})
import { backup, restore, uniqueNames } from './settings'
it('restores settings locally, ignoring expired visits, refusing foreign history or a sample mismatch', () => {
  const text = backup('sample', sampleGyms, { 'visit-0': 0, stale: 1 })
  const props = { ...sample, mode: 'sample' as const }
  expect(restore(text, props)).toEqual({ profiles: sampleGyms, tags: { 'visit-0': 0 } })
  expect(() => restore(text, { ...props, mode: 'connected' })).toThrow()
  expect(() => restore(text, { ...props, workouts: [] })).toThrow()
  expect(() => restore(backup('sample', sampleGyms, { 'visit-0': 3 }), props)).toThrow()
  expect(uniqueNames([' My gym ', 'my gym'])).toBe(false)
  expect(uniqueNames(['  ', 'North'])).toBe(false)
})
