import type { Workout } from '../../packages/core/types'
import { attempts, byExercise, type Attempt } from '../../packages/training/history'
export type Convention = 'added' | 'total'
export type Metric = 'total' | 'added' | 'relative'
export function ledger(workouts: Workout[]) {
  return byExercise(
    attempts(workouts).filter(
      ({ exercise: e }) =>
        /\b(pull[ -]?ups?|dips?)\b/i.test(e.title) &&
        !/assist|negativ|band|kipping|machine|eccentric|pulldown|bench dip/i.test(e.title),
    ),
  )
}
export function calculate(kg: number, body: number | undefined, mode: Convention) {
  if (!Number.isFinite(kg) || kg < 0) throw Error('Invalid load')
  // A missing weigh-in rules out derived quantities only. A recorded total
  // already includes body mass and is useful without an inferred breakdown.
  if (body === undefined)
    return {
      total: mode === 'total' && kg > 0 ? kg : null,
      added: mode === 'added' ? kg : null,
      relative: null,
    }
  if (!Number.isFinite(body) || body <= 0 || body > 600) throw Error('Invalid body mass')
  const total = mode === 'total' ? kg : body + kg
  if (total < body - 1e-6) throw Error('Recorded total below body mass')
  return { total, added: Math.max(0, total - body), relative: total / body }
}
export function best(records: Attempt[], reps: number) {
  const winners = new Map<string, Attempt>()
  for (const a of records) {
    const prev = winners.get(a.session.id)
    if (a.set.reps === reps && (!prev || prev.set.weight_kg < a.set.weight_kg)) winners.set(a.session.id, a)
  }
  return [...winners.values()]
}
