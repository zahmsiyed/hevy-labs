import { exercise, workout, set } from '../../packages/core/fixtures'
import type { Dataset } from '../../packages/core/types'

function lift(title: string, kg: number, reps: number, count: number) {
  return exercise(
    title,
    Array.from({ length: count }, () => set(kg, reps)),
  )
}
const curls = lift('Bicep Curl (Dumbbell)', 12.5, 10, 5)
const row = lift('Seated Cable Row', 55, 8, 4)
const bench = lift('Bench Press (Barbell)', 75, 6, 4)
const calves = lift('Standing Calf Raise', 70, 15, 4)
const flies = lift('Reverse Fly', 10, 12, 3)
export const sample: Dataset = {
  workouts: [
    workout('a', '2026-12-21', 'Quick Upper', [bench, row, flies, curls], 96),
    workout('b', '2026-12-19', 'Pull Day', [row, curls, flies], 63),
    workout('c', '2026-12-16', 'Leg Day', [lift('Leg Press', 120, 10, 5), calves], 50),
    workout('d', '2026-12-14', 'Quick Upper', [bench, row, flies, curls], 82),
    workout('e', '2026-12-10', 'Pull Day', [row, curls, flies], 72),
    workout('f', '2026-12-08', 'Leg Day', [lift('Leg Press', 120, 10, 5), calves], 49),
  ],
  routines: [],
}
