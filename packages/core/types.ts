import type { ReactNode } from 'react'

export type SetType = 'warmup' | 'normal' | 'failure' | 'dropset'
export interface LiftSet {
  index: number
  type: SetType
  weight_kg: number | null
  reps: number | null
  rep_range?: { start: number | null; end: number | null } | null
  duration_seconds?: number | null
  distance_meters?: number | null
  custom_metric?: number | null
  rpe?: number | null
}
export interface Exercise {
  index: number
  title: string
  exercise_template_id: string
  superset_id: number | null
  rest_seconds?: number | null
  notes?: string | null
  pinned_notes?: { content: string }[]
  sets: LiftSet[]
}
export interface Workout {
  id: string
  title: string
  start_time: string
  end_time: string
  exercises: Exercise[]
}
export interface Routine {
  id: string
  title: string
  updated_at?: string
  folder_id?: number | null
  notes?: string | null
  exercises: Exercise[]
}
export interface Dataset {
  workouts: Workout[]
  routines: Routine[]
}
export interface AppProps extends Dataset {
  mode: 'sample' | 'connected'
  controls: ReactNode
  writesEnabled?: boolean
}
export type Unit = 'kg' | 'lb'
export const inUnit = (kg: number, unit: Unit) => (unit === 'kg' ? kg : kg / 0.45359237)
export const toKg = (value: number, unit: Unit) => (unit === 'kg' ? value : value * 0.45359237)
export const formatLoad = (kg: number, unit: Unit) => Number(inUnit(kg, unit).toFixed(2)).toString()
