import type { Exercise, LiftSet } from '../core/types'

// Shared planned-set checks. Readers can skip missing data while the writer
// must reject any edit that cannot safely preserve the original targets.
export function regularSets(exercise: Exercise) {
  return exercise.sets.filter((set) => set.type === 'normal')
}

export function positive(value: number | null | undefined): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
}

export function orderedRange(range: LiftSet['rep_range']): range is { start: number; end: number } {
  return range?.start != null && range.end != null && range.start <= range.end
}
