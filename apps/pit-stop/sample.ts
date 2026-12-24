import type { Dataset, Exercise } from '../../packages/core/types'

function block(index: number, title: string, loads: number[], reps: number[]): Exercise {
  return {
    index,
    title,
    exercise_template_id: title,
    superset_id: null,
    sets: loads.map((weight_kg, j) => ({
      index: j,
      type: j < 2 ? 'warmup' : 'normal',
      weight_kg,
      reps: reps[j],
    })),
  }
}

export const sample: Dataset = {
  workouts: [],
  routines: [
    {
      id: 'strength',
      title: 'Strength day',
      exercises: [
        block(0, 'Bench Press (Barbell)', [60, 80, 100, 100, 80, 60], [8, 5, 3, 3, 6, 10]),
        block(1, 'Bent Over Row (Barbell)', [40, 50, 65, 65, 60], [8, 5, 6, 6, 8]),
      ],
    },
    {
      id: 'lower',
      title: 'Lower body',
      exercises: [
        block(0, 'Squat (Barbell)', [50, 80, 100, 120, 120, 100], [8, 5, 3, 3, 3, 8]),
        block(1, 'Romanian Deadlift (Barbell)', [40, 60, 80, 90, 90], [8, 6, 6, 6, 6]),
      ],
    },
  ],
}
