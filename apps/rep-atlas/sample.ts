import type { Dataset, Exercise } from '../../packages/core/types'

const profiles = [
  [12, 11, 10, 8, 6, 5, 3, 2, 1],
  [15, 14, 13, 11, 10, 7, 5, 3, 1],
]
const work = (i: number, id: string, title: string, weights: number[], reps: number[]): Exercise => ({
  index: i,
  exercise_template_id: id,
  title,
  superset_id: null,
  sets: weights.map((kg, j) => ({ index: j, type: j ? 'normal' : 'warmup', weight_kg: kg, reps: reps[j] })),
})

export const sample: Dataset = {
  routines: [],
  workouts: Array.from({ length: 32 }, (_, i) => {
    const time = Date.UTC(2026, 11, 20 - Math.floor((31 - i) * 3.5), 12)
    const week = i % 16
    const best = profiles[Number(i >= 16)]
    const a = [0, 2, 1, 4, 2, 1, 3, 5, 3, 6, 4, 7, 5, 6, 7, 8][week]
    const b = Math.max(0, a - 2)
    const load = 60 + 5 * a
    const reps = best[a] - (week < 5 && a > 1 ? 1 : 0)
    return {
      id: 'atlas-session-' + i,
      title: i % 2 ? 'Upper body · Strength' : 'Upper body · Volume',
      start_time: new Date(time).toISOString(),
      end_time: new Date(time + 3600000).toISOString(),
      exercises: [
        work(
          0,
          'press',
          'Bench Press (Barbell)',
          [40, load, 60 + b * 5, 60 + b * 5],
          [8, reps, best[b] - 2, Math.max(1, best[b] - 3 - (i % 2))],
        ),
        work(
          1,
          'row',
          'Bent Over Row (Barbell)',
          [25, 40 + 5 * (week % 5), 40 + 5 * (week % 5)],
          [10, 12 - (week % 5) * 2 + Number(i > 15), 10 - (week % 5) * 2],
        ),
        ...(i % 2 === 0
          ? [work(2, 'incline', 'Incline Bench Press (Dumbbell)', [10, 22.5, 20], [12, i >= 16 ? 8 : 10, 12])]
          : []),
      ],
    }
  }),
}
