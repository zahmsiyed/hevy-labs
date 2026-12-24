import type { Dataset, Exercise, Routine } from '../../packages/core/types'

function exercise(
  index: number,
  title: string,
  weight: number,
  sets: number,
  reps: number,
  warmup = false,
): Exercise {
  return {
    index,
    title,
    exercise_template_id: title.toLowerCase().replace(/\W+/g, '-'),
    rest_seconds: 120,
    superset_id: null,
    pinned_notes: [],
    sets: Array.from({ length: sets + Number(warmup) }, (_, i) => ({
      index: i,
      type: warmup && !i ? 'warmup' : 'normal',
      weight_kg: warmup && !i ? weight / 2 : weight,
      reps: warmup && !i ? 10 : reps,
    })),
  }
}

function routine(id: string, title: string, exercises: Exercise[]): Routine {
  return { id, title, exercises, updated_at: '2026-12-19T11:00:00Z', folder_id: null }
}

export const sample: Dataset = {
  workouts: [],
  routines: [
    routine('day-a', 'Upper A', [
      exercise(0, 'Bench Press (Barbell)', 80, 4, 8, true),
      exercise(1, 'Bent Over Row (Barbell)', 70, 4, 10, true),
      exercise(2, 'Bicep Curl (Dumbbell)', 15, 3, 12),
    ]),
    routine('day-b', 'Upper B', [
      exercise(0, 'Overhead Press (Barbell)', 50, 3, 8, true),
      exercise(1, 'Seated Row (Cable)', 55, 4, 10, true),
      exercise(2, 'Bicep Curl (Dumbbell)', 15, 3, 12),
    ]),
    routine('day-c', 'Lower body', [
      exercise(0, 'Squat (Barbell)', 100, 4, 6, true),
      exercise(1, 'Romanian Deadlift', 90, 3, 8, true),
      exercise(2, 'Calf Raise', 60, 3, 10),
    ]),
  ],
}
