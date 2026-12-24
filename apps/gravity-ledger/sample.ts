import { workout, exercise, set } from '../../packages/core/fixtures'
import type { Dataset } from '../../packages/core/types'
export const weighIns = [70, 71, 72, 74, 76, 77, 79, 80]
export const sample: Dataset = {
  routines: [],
  workouts: weighIns.map((_, i) =>
    workout('strict-' + i, '2026-' + String(5 + i).padStart(2, '0') + '-12', 'Strength • ' + (i + 1), [
      exercise('Pull Up (Weighted)', [
        set(0, 8, 'warmup'),
        set([30, 27.5, 30, 30, 27.5, 30, 30, 30][i], 5),
        set(i + 15, 8),
      ]),
      exercise('Dip (Weighted)', [set(i + 30, 5), set(i + 20, 8)]),
    ]),
  ),
}
