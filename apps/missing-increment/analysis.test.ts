import { it, expect } from 'vitest'
import { jump, evidence } from './analysis'
import { sample } from './sample'
import { attempts, byExercise } from '../../packages/training/history'
it('compares equal gaps in context', () => {
  expect(jump(7.5, 10)?.percent.toFixed(1)).toBe('33.3')
  expect(jump(80, 82.5)?.percent.toFixed(1)).toBe('3.1')
  for (const value of [0, -5, NaN, Infinity, 10, 11]) expect(jump(value, 10)).toBeNull()
  expect(jump(5, Infinity)).toBeNull()
})
it('takes only the best matched attempt in each session and excludes warm-ups', () => {
  const [lateral] = byExercise(attempts(sample.workouts))
  expect(evidence(lateral, 7.5, 'kg').map((a) => a.set.reps)).toEqual([15, 15, 14, 12, 14, 13, 12])
  expect(evidence(lateral, 16.53, 'lb')).toHaveLength(7)
  expect(evidence(lateral, 10, 'kg')).toHaveLength(1)
  expect(evidence(lateral, 5, 'kg')).toEqual([])
})
