import type { Dataset } from '../../packages/core/types'
import { exercise, set, workout } from '../../packages/core/fixtures'

const program = [
  // Position, load, reps, time since the previous session
  [1, 25, 10, 0],
  [3, 25, 8, 4],
  [4, 25, 9, 6],
  [1, 25, 10, 5],
  [1, 27.5, 9, 5],
  [4, 27.5, 7, 4],
  [3, 27.5, 8, 8],
  [1, 27.5, 11, 5],
  [1, 27.5, 9, 7],
  [3, 27.5, 10, 4],
  [3, 30, 6, 6],
  [1, 30, 10, 4],
  [1, 30, 10, 8],
  [4, 30, 8, 6],
  [3, 30, 8, 7],
  [1, 30, 11, 4],
]
let date = Date.parse('2026-09-16T12:00:00Z')
export const sample: Dataset = {
  routines: [],
  workouts: program.map(([position, weight, reps, delay], i) => {
    date += delay * 86400000
    const push = exercise(
      'Incline dumbbell press',
      [set(15, 10, 'warmup'), { ...set(weight, reps), rpe: 8 + (i % 3) * 0.5 }, set(weight, 7)],
      'incline',
    )
    const cable = exercise('Cable fly', [set(15, 12), set(15, 10)], 'cable')
    const row = exercise('Seated row', [set(50, i % 3 === 1 ? 8 : 10), set(50, 8)], 'row')
    const triceps = exercise('Triceps extension', [set(17.5, 14), set(17.5, 12)], 'ext')
    const variations = [row, cable, triceps]
    variations.splice(position - 1, 0, push)
    return workout(
      'day-' + i,
      new Date(date).toISOString(),
      i % 2 ? 'Upper body B' : 'Upper body A',
      variations,
    )
  }),
}
