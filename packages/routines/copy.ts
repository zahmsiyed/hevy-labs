import { z } from 'zod'
import type { Exercise, LiftSet, Routine } from '../core/types'
import { orderedRange, positive, regularSets } from './validation'

const index = z.number().int().nonnegative()
const optionalMetric = z.number().nullish()
const setSchema = z.strictObject({
  index,
  type: z.enum(['normal', 'warmup', 'failure', 'dropset']),
  weight_kg: z.number().nullable(),
  reps: index.nullable(),
  distance_meters: index.nullish(),
  duration_seconds: index.nullish(),
  custom_metric: optionalMetric,
  rep_range: z.strictObject({ start: index, end: index }).refine(orderedRange).nullish(),
  // POST /v1/routines has no RPE field. Never silently discard a target.
  rpe: z.null().optional(),
})
const exerciseSchema = z
  .strictObject({
    index,
    title: z.string().min(1),
    exercise_template_id: z.string().min(1),
    superset_id: index.nullable(),
    rest_seconds: index.nullish(),
    notes: z.string().nullish(),
    pinned_notes: z
      .array(
        z.strictObject({
          content: z.string().min(1).max(10000),
          id: z.string().optional(),
          created_at: z.string().optional(),
        }),
      )
      .optional(),
    sets: z.array(setSchema).min(1).max(100),
  })
  .refine((e) => e.sets.every((s, i) => !i || s.index > e.sets[i - 1].index))
export const sourceSchema = z
  .strictObject({
    id: z.string().min(1),
    title: z.string().trim().min(1),
    folder_id: index.nullish(),
    updated_at: z.string().optional(),
    created_at: z.string().optional(),
    notes: z.string().nullish(),
    exercises: z.array(exerciseSchema).min(1).max(100),
  })
  .refine((r) => r.exercises.every((e, i) => !i || e.index > r.exercises[i - 1].index))

export const editSchema = z
  .strictObject({
    index,
    kind: z.enum(['sets', 'load']),
    amount: z
      .number()
      .finite()
      .refine((n) => n !== 0),
  })
  .refine((edit) =>
    edit.kind === 'sets'
      ? Number.isInteger(edit.amount) && Math.abs(edit.amount) <= 3
      : Math.abs(edit.amount) <= 50 && Math.abs(edit.amount) >= 0.1,
  )
export type Edit = z.infer<typeof editSchema>
export const increments = [0.25, 0.5, 1, 1.25, 2.5, 5] as const
export const copyRequest = z
  .strictObject({
    source: sourceSchema,
    edits: z.array(editSchema).min(1).max(200),
    increment: z.literal(increments),
    confirmed: z.literal(true),
  })
  .refine(
    ({ edits, source }) =>
      new Set(edits.map((e) => e.index + '-' + e.kind)).size === edits.length &&
      edits.every(({ index }) => source.exercises.some((e) => e.index === index)),
  )
export type CopyRequest = z.input<typeof copyRequest>

export function roundedLoad(kg: number, delta: number, increment: number) {
  const raw = (kg * (100 + delta)) / 100
  const value = Math.round((raw + Number.EPSILON * raw) / increment) * increment
  return { raw, value }
}

export function applyEdits(exercise: Exercise, edits: Edit[], increment: number): Exercise {
  const count = edits.find((e) => e.index === exercise.index && e.kind === 'sets')?.amount
  const percent = edits.find((e) => e.index === exercise.index && e.kind === 'load')?.amount
  if (!count && !percent) return exercise
  if (exercise.sets.some((s) => s.type === 'failure' || s.type === 'dropset'))
    throw new Error('Keep exercises with failure or drop sets unchanged.')
  const working = regularSets(exercise)
  if (!working.length || working.length + (count ?? 0) < 1)
    throw new Error('Keep at least one working set per exercise.')
  if (exercise.sets.length + (count ?? 0) > 100) throw new Error('This would exceed 100 sets.')
  const last = working.at(-1)!
  let remaining = working.length + (count ?? 0)
  const sets = exercise.sets
    .flatMap((s): LiftSet[] => {
      if (s.type !== 'normal') return [s]
      if (--remaining < 0) return []
      return s === last && count && count > 0 ? Array(count + 1).fill(s) : [s]
    })
    .map((s, index) => ({ ...s, index }))
  if (percent) {
    let changed = false
    for (const s of sets) {
      if (s.type !== 'normal') continue
      const weight = s.weight_kg
      if (!positive(weight)) throw new Error('All working sets need positive weights.')
      const { value } = roundedLoad(weight, percent, increment)
      if (!Number.isFinite(value) || value <= 0 || (value - weight) * percent < 0)
        throw new Error('That step rounds in the wrong direction. Choose a finer one.')
      changed ||= value !== weight
      s.weight_kg = value
    }
    if (!changed) throw new Error('Rounding leaves these weights unchanged. Choose a finer step.')
  }
  return { ...exercise, sets }
}

function toPostExercise(e: Exercise) {
  const notes = e.pinned_notes?.map(({ content }) => ({ content })) ?? (e.notes ? [{ content: e.notes }] : [])
  // Hevy describes the deprecated field as the ordered pins joined together.
  // POST ignores that field when pins are present, so a discrepancy would
  // silently lose content. Allow different whitespace between pins.
  if (e.notes && e.pinned_notes) {
    const normalize = (s: string) => s.trim().replace(/\s+/gu, ' ')
    const content = notes.map((note) => normalize(note.content))
    const legacy = normalize(e.notes)
    if (content.join(' ') !== legacy && content.join('') !== legacy)
      throw new Error('The two note fields disagree. Check the exercise notes before copying.')
  }
  if (notes.some((note) => note.content.length > 10000))
    throw new Error('An exercise note is too long to copy.')
  return {
    exercise_template_id: e.exercise_template_id,
    superset_id: e.superset_id,
    rest_seconds: e.rest_seconds ?? null,
    pinned_notes: notes,
    sets: e.sets.map((s) => ({
      type: s.type,
      weight_kg: s.weight_kg,
      reps: s.reps,
      rep_range: s.rep_range ? { start: s.rep_range.start, end: s.rep_range.end } : null,
      distance_meters: s.distance_meters ?? null,
      duration_seconds: s.duration_seconds ?? null,
      custom_metric: s.custom_metric ?? null,
    })),
  }
}
function postFields(source: Routine) {
  return {
    title: source.title,
    folder_id: source.folder_id ?? null,
    notes: source.notes ?? '',
    exercises: source.exercises.map(toPostExercise),
  }
}

/** Deterministic wire payload. Re-run on the server using the fresh source. */
export function makeCopy(source: Routine, edits: Edit[], increment: number) {
  const data = copyRequest.parse({ source, edits, increment, confirmed: true })
  const exercises = data.source.exercises.map((e) => applyEdits(e, data.edits, data.increment))
  return { routine: postFields({ ...data.source, title: data.source.title + ' · Red Pen', exercises }) }
}

export function sameRoutine(expected: ReturnType<typeof makeCopy>['routine'], actual: Routine) {
  const parsed = sourceSchema.safeParse(actual)
  if (!parsed.success) return false
  try {
    return JSON.stringify(postFields(parsed.data)) === JSON.stringify(expected)
  } catch {
    return false
  }
}
