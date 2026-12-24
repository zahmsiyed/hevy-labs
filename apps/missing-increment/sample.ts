import type { Dataset } from '../../packages/core/types'
import { workout, exercise, set } from '../../packages/core/fixtures'
export const sample: Dataset = {
  routines: [],
  workouts: Array.from({ length: 7 }, (_, i) =>
    workout('jump-' + i, '2026-12-' + String(3 + i * 3).padStart(2, '0'), 'Upper ' + (i + 1), [
      exercise('Lateral Raise (Dumbbell)', [
        set(5, 12, 'warmup'),
        set(i === 3 ? 10 : 7.5, [11, 13, 14, 6, 14, 15, 15][i]),
        set(7.5, 12),
      ]),
      exercise('Bench Press (Barbell)', [
        set(60, 8, 'warmup'),
        set(i === 4 ? 82.5 : 80, [6, 7, 7, 8, 5, 8, 9][i]),
      ]),
      exercise('Hammer Curl (Dumbbell)', [set(12.5, 10)]),
    ]),
  ),
}
