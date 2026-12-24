import { type Attempt } from '../../packages/training/history'
import { inUnit, type Unit } from '../../packages/core/types'
export function jump(current: number, next: number) {
  const difference = next - current
  if (
    !Number.isFinite(current) ||
    current <= 0 ||
    !Number.isFinite(next) ||
    difference <= 0 ||
    !Number.isFinite((100 * difference) / current)
  )
    return null
  return { difference, percent: (100 * difference) / current }
}
export function evidence(group: Attempt[], load: number, unit: Unit) {
  const best = new Map<string, Attempt>()
  for (const row of group) {
    // Match the displayed precision while preserving the recorded load.
    if (inUnit(row.set.weight_kg, unit).toFixed(2) !== load.toFixed(2)) continue
    const prev = best.get(row.session.id)
    if (!prev || prev.set.reps < row.set.reps) best.set(row.session.id, row)
  }
  return [...best.values()].reverse()
}
