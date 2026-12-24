import type { Dataset } from '../../packages/core/types'

const names = ['Push', 'Pull', 'Legs']
const exercises = [
  ['Bench Press', 'Shoulder Press', 'Cable Fly'],
  ['Barbell Row', 'Lat Pulldown', 'Biceps Curl'],
  ['Front Squat', 'Leg Curl', 'Calf Raise'],
]
const offsets = [0, 1, 3, 5, 7, 9, 10, 13, 14, 16, 18, 24, 26, 27, 29, 31, 33, 34]
export const sample: Dataset = {
  routines: [],
  workouts: offsets.map((offset, i) => {
    const time = Date.UTC(2026, 9, 26 + offset, 12)
    const phase = i % 3
    return {
      id: 'split-' + i,
      title: i === 11 ? 'Back in the gym' : names[phase] + ' · ' + (i % 2 ? 'Strength' : 'Volume'),
      start_time: new Date(time).toISOString(),
      end_time: new Date(time + 3600000).toISOString(),
      exercises: exercises[phase].map((title, index) => ({
        exercise_template_id: title,
        title,
        index,
        superset_id: null,
        sets: [0, 1, 2].map((j) => ({
          index: j,
          type: 'normal',
          weight_kg: 60 - 15 * index + 10 * phase,
          reps: 10 - j,
        })),
      })),
    }
  }),
}
