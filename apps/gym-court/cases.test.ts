import { it, expect } from 'vitest'
import { workout } from '../../packages/core/fixtures'
import { docket } from './cases'
import { sample } from './sample'
const date = new Date('2026-12-23')
it('builds six reproducible cases with inspectable evidence and a defense', () => {
  const cases = docket(sample.workouts, date)
  expect(new Set(cases.map((c) => c.id)).size).toBe(6)
  expect(cases[0].argument).toContain('96 minutes')
  expect(cases).toEqual(docket([...sample.workouts].reverse(), new Date('2026-12-24')))
  expect(cases[0].id).not.toBe(docket(sample.workouts, new Date('2026-12-29'))[0].id)
  for (const c of cases) {
    expect(c.defense).toContain(c.evidence[0].title)
    expect(c.evidence.length).toBeGreaterThan(0)
    for (const w of c.evidence) expect(sample.workouts).toContain(w)
  }
})
it('uses a one-session fallback and ignores invalid or impossible durations', () => {
  const logs = [1, -1, 0, 500].map((n, i) => workout(String(i), '2026-12-02', 'Morning', [], n))
  expect(docket(logs, date).map((c) => c.id)).toEqual(['cameo'])
  expect(docket(logs.slice(1), date)).toEqual([])
  expect(docket([], date)).toEqual([])
  expect(docket([...sample.workouts, ...sample.workouts], date)).toEqual(docket(sample.workouts, date))
})
it('quotes the actual word in the charge and gives each case a distinct defense', () => {
  const [charge] = docket([workout('a', '2026-12-12', 'Express Legs', [], 80)], date)
  expect(charge.quip).toContain('“express”')
  expect(charge.quip).not.toContain('“quick”')
  expect(new Set(docket(sample.workouts, date).map((c) => c.defense.split('.')[0])).size).toBe(6)
})
