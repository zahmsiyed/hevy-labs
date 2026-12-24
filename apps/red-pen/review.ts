import type { Routine, Exercise, LiftSet } from '../../packages/core/types'
import { makeCopy, sameRoutine, applyEdits, type Edit } from '../../packages/routines/copy'
import type { Proposal } from '../../packages/routines/interpret'

export type BatchItem = {
  source: Routine
  edits: Edit[]
  increment: number
  copy: ReturnType<typeof makeCopy>['routine']
}

export function prepareBatch(plan: Proposal, selected: string[], increment: number) {
  const editsByRoutine = new Map<Routine, Edit[]>()
  for (const c of plan.changes) {
    if (!selected.includes(c.key)) continue
    const edits = editsByRoutine.get(c.routine) ?? []
    editsByRoutine.set(c.routine, [...edits, c.edit])
  }
  const batch: BatchItem[] = []
  for (const [source, edits] of editsByRoutine) {
    const { routine } = makeCopy(source, edits, increment)
    if (batch.some((item) => item.copy.title === routine.title))
      throw new Error('These titles are identical. Select a single routine to continue.')
    batch.push({ source, edits, increment, copy: routine })
  }
  return batch
}

export function exerciseSummary(exercise: Exercise) {
  const descriptions = new Map<string, number>()
  for (const s of exercise.sets) {
    if (s.type !== 'normal') continue
    const target = targetSummary(s)
    descriptions.set(target, (descriptions.get(target) ?? 0) + 1)
  }
  return [...descriptions.entries()].map(([target, n]) => n + ' × ' + target).join(' · ') || 'No regular sets'
}

export function targetSummary(s: LiftSet) {
  return (
    [
      s.rep_range ? s.rep_range.start + '–' + s.rep_range.end : s.reps,
      s.weight_kg !== null ? '@ ' + s.weight_kg + ' kg' : null,
      s.duration_seconds != null ? s.duration_seconds + 's' : null,
      s.distance_meters != null ? s.distance_meters + 'm' : null,
      s.custom_metric != null ? s.custom_metric + ' units' : null,
    ]
      .filter((value) => value != null)
      .join(' ') || 'Unspecified'
  )
}

export function rehearse(item: BatchItem) {
  const simulated: Routine = {
    ...item.source,
    id: 'sample-' + item.source.id,
    title: item.copy.title,
    exercises: item.source.exercises.map((ex) => applyEdits(ex, item.edits, item.increment)),
  }
  if (!sameRoutine(item.copy, simulated)) throw new Error('The rehearsal failed to match the preview.')
}

export interface Outcome {
  item: BatchItem
  status: 'verified' | 'rehearsed' | 'blocked' | 'uncertain' | 'pending'
  detail: string
}

function approvedPlan({ source, increment, edits }: BatchItem) {
  return { source, increment, edits, confirmed: true }
}
const headers = { 'Content-Type': 'application/json', 'X-Hevy-Action': '1' }

async function verified(response: Response, item: BatchItem) {
  if (response.status !== 200) return false
  const result = await response.json()
  return (
    typeof result?.id === 'string' &&
    result.id.length > 0 &&
    result.id !== item.source.id &&
    result.title === item.copy.title
  )
}

export async function saveOne(item: BatchItem, sample: boolean): Promise<Outcome> {
  if (sample) {
    rehearse(item)
    return { item, status: 'rehearsed', detail: 'Sample copy verified in memory' }
  }
  try {
    const response = await fetch('/api/red-pen/copy', {
      method: 'POST',
      credentials: 'same-origin',
      headers,
      body: JSON.stringify(approvedPlan(item)),
      signal: AbortSignal.timeout(60000),
    })
    if (await verified(response, item)) return { item, status: 'verified', detail: 'Verified in Hevy' }
    const reason: Record<number, string> = {
      400: 'This routine contains unsupported fields. Export the preview.',
      401: 'Your session has expired. Reconnect and check Hevy.',
      403: 'Check write access and available routine slots. Free accounts allow four standalone routines.',
      404: 'This routine is unavailable. Reload and review the source.',
      409: 'Copy blocked before creation. Check for changed routines, conflicting titles or earlier attempts in Hevy.',
      413: 'This routine is too large. Export the preview.',
      429: 'Wait for the request limit to reset before checking Hevy.',
    }
    if (Object.hasOwn(reason, response.status))
      return { item, status: 'blocked', detail: reason[response.status] }
  } catch {
    // An interrupted POST may still have succeeded. Never replay it.
  }
  return {
    item,
    status: 'uncertain',
    detail: 'Save unconfirmed. Check the saved copy before making another change.',
  }
}

export async function checkSaved(outcome: Outcome): Promise<Outcome> {
  if (outcome.status !== 'uncertain') return outcome
  const { item } = outcome
  try {
    // Send the approved plan only to the dedicated receipt check. The server
    // rejects this envelope on its creation endpoint.
    const response = await fetch('/api/red-pen/check-copy', {
      method: 'POST',
      credentials: 'same-origin',
      headers,
      body: JSON.stringify({ plan: approvedPlan(item) }),
      signal: AbortSignal.timeout(42000),
    })
    if (await verified(response, item))
      return { item, status: 'verified', detail: 'One exact matching copy verified against the receipt' }
    if (response.status === 409)
      return {
        item,
        status: 'blocked',
        detail: 'No matching receipt. Check your account in Hevy before continuing.',
      }
    if (response.status === 401)
      return { item, status: 'blocked', detail: 'Your session has expired. Reconnect and check Hevy.' }
    if (response.status === 202)
      return { ...outcome, detail: 'No unique match verified. Check your account in Hevy.' }
  } catch {
    // A failed receipt lookup cannot prove that an earlier write failed.
  }
  return { ...outcome, detail: 'Could not check the receipt. No new write was attempted.' }
}
