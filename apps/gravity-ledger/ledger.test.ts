import { it, expect } from 'vitest'
import { ledger, best, calculate } from './ledger'
import { sample } from './sample'
import { exercise, set, workout } from '../../packages/core/fixtures'
it('keeps added and total attempts separate, with manual body mass', () => {
  expect(calculate(30, 70, 'added')).toEqual({ added: 30, total: 100, relative: 100 / 70 })
  expect(calculate(30, 80, 'added')).toEqual(calculate(110, 80, 'total'))
  expect(calculate(30, undefined, 'added')).toEqual({ added: 30, total: null, relative: null })
  expect(calculate(100, undefined, 'total').added).toBeNull()
  for (const n of [0, -1, NaN, Infinity, 700]) expect(() => calculate(30, n, 'added')).toThrow()
  expect(() => calculate(30, 70, 'total')).toThrow()
})
it('isolates exercise variants and takes the strongest same-rep set once per session', () => {
  const bad = workout(
    'b',
    '2026-01-10',
    'Bodyweight',
    ['Band Pull Up', 'Assisted Dip', 'Dips (Machine)', 'Kipping Pull-Up'].map((title) =>
      exercise(title, [set(10, 5)]),
    ),
  )
  expect(ledger([bad])).toHaveLength(0)
  const logs = ledger(sample.workouts)
  expect(logs).toHaveLength(2)
  expect(best(logs[0], 5)).toHaveLength(8)
  expect(best(logs[0], 9)).toEqual([])
  const one = workout('a', '2026-01-10', 'Strength', [
    exercise('Dip', [set(60, 5, 'warmup'), set(40, 5), set(50, 5)]),
  ])
  expect(best(ledger([one])[0], 5)[0].set.weight_kg).toBe(50)
})
