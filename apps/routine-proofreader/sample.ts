import type { Exercise, Dataset, LiftSet } from '../../packages/core/types'

function block(
  index: number,
  title: string,
  weight: number | null,
  reps: number | null,
  count = 3,
): Exercise {
  return {
    index,
    title,
    exercise_template_id: title.toLowerCase().replace(/[^a-z]+/g, '-'),
    superset_id: null,
    rest_seconds: 90,
    sets: Array.from({ length: count }, (_, index): LiftSet => ({
      index,
      type: 'normal',
      reps,
      weight_kg: weight,
    })),
  }
}
const press = 'Shoulder Press (Dumbbell)'
const shoulder = block(0, press, 25, 8)
shoulder.sets[1].weight_kg = 80
const row = block(1, 'Seated Row (Cable)', 55, 10)
const raise = block(2, 'Lateral Raise (Dumbbell)', 7.5, 12)
raise.sets[2].reps = null
const curls = block(3, 'Bicep Curl (Dumbbell)', 15, 10)
const copy = { ...structuredClone(curls), index: 4 }
const core = block(5, 'Plank', null, null)
core.sets.forEach((s) => (s.duration_seconds = 45))
const chin = block(6, 'Chin Up', null, 8)
const squats = block(0, 'Squat (Barbell)', 100, 5, 4)
const deadlift = block(1, 'Romanian Deadlift', 90, 8)
const calf = block(2, 'Standing Calf Raise', 45, 15)
const bridge = block(3, 'Glute Bridge', null, 15)
const history = [20, 20, 22.5, 25, 22.5, 25]
export const sample: Dataset = {
  routines: [
    { id: 'sample-upper', title: 'Upper body A', exercises: [shoulder, row, raise, curls, copy, core, chin] },
    { id: 'sample-lower', title: 'Lower body B', exercises: [squats, deadlift, calf, bridge] },
  ],
  workouts: history.map((kg, i) => ({
    id: 'session-' + i,
    title: 'Full body ' + (i + 1),
    start_time: new Date(Date.UTC(2026, 10, 12 + i * 7, 16)).toISOString(),
    end_time: new Date(Date.UTC(2026, 10, 12 + i * 7, 17)).toISOString(),
    exercises: [
      block(0, press, kg, 8),
      row,
      block(2, raise.title, 7.5, 12),
      curls,
      { ...squats, index: 4 },
      { ...deadlift, index: 5 },
      { ...calf, index: 6 },
    ],
  })),
}
