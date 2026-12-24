import type { Dataset, Exercise, LiftSet, Routine, Workout } from './types'

// The gateway validates the upstream schema. Also fail closed on truncated or
// incompatible application payloads before mounting an analysis or edit screen.
function validSet(row: LiftSet) {
  return (
    Number.isInteger(row?.index) &&
    ['normal', 'warmup', 'dropset', 'failure'].includes(row?.type) &&
    (row?.weight_kg === null || Number.isFinite(row?.weight_kg)) &&
    (row?.reps === null || Number.isInteger(row?.reps))
  )
}
function validExercise(row: Exercise) {
  return (
    typeof row?.title === 'string' &&
    typeof row?.exercise_template_id === 'string' &&
    Number.isInteger(row.index) &&
    Array.isArray(row.sets) &&
    row.sets.every(validSet)
  )
}
function validRecord(row: Routine) {
  return (
    typeof row?.id === 'string' &&
    typeof row?.title === 'string' &&
    Array.isArray(row.exercises) &&
    row.exercises.every(validExercise)
  )
}
function validWorkout(row: Workout) {
  return (
    validRecord(row) &&
    Number.isFinite(Date.parse(row.start_time)) &&
    Number.isFinite(Date.parse(row.end_time))
  )
}
export function validData(value: Dataset) {
  return (
    Array.isArray(value?.workouts) &&
    Array.isArray(value?.routines) &&
    value.workouts.every(validWorkout) &&
    value.routines.every(validRecord)
  )
}
