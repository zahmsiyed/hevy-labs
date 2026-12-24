import type { Dataset } from '../../packages/core/types'
import { exercise, workout, set, routine } from '../../packages/core/fixtures'
const block = (title: string, kg: number) => exercise(title, [set(kg, 10), set(kg, 8), set(kg, 8)])
export const sample: Dataset = {
  routines: [
    routine('r1', 'Upper body', [block('Chest Press', 70), block('Lat Pulldown', 65), block('Pec Deck', 35)]),
    routine('r2', 'Lower body', [block('Leg Press', 185), block('Leg Extension', 40)]),
  ],
  workouts: Array.from({ length: 11 }, (_, i) => {
    const home = i % 2 === 0
    return workout('visit-' + i, '2026-12-' + String(1 + 2 * i).padStart(2, '0'), 'Strength ' + (i + 1), [
      block('Chest Press', (home ? 60 : 45) + Math.floor(i / 2) * 2.5),
      block('Lat Pulldown', home ? 75 : 65),
      block(home ? 'Pec Deck' : 'Cable Fly', home ? 35 : 15),
      block('Leg Press', (home ? 180 : 120) + Math.floor(i / 2) * 5),
      block('Leg Extension', home ? 45 : 40),
    ])
  }),
}
