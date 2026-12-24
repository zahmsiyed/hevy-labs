import { describe, it, expect } from 'vitest'
import { sample } from '../../apps/red-pen/sample'
import { makeCopy, copyRequest, sameRoutine, applyEdits, type Edit } from './copy'
import type { Routine } from '../core/types'

const source = sample.routines[0]
const edits: Edit[] = [
  { index: 1, kind: 'sets', amount: -1 },
  { index: 1, kind: 'load', amount: -10 },
]
describe('copy-only routine transformations', () => {
  it('round-trips supported fields, preserves unrelated values, notes, folder, original and warm-ups', () => {
    const populated = structuredClone(source)
    populated.exercises[0].pinned_notes = [{ content: 'First note' }, { content: 'Second note' }]
    populated.exercises[0].sets[1].rep_range = { start: 5, end: 8 }
    populated.folder_id = 2
    const original = structuredClone(populated)
    const { routine } = makeCopy(populated, edits, 2.5)
    expect(populated).toEqual(original)
    expect(routine.title).toBe('Upper A · Red Pen')
    expect(routine.folder_id).toBe(2)
    expect(routine.exercises[0].pinned_notes).toEqual(populated.exercises[0].pinned_notes)
    expect(routine.exercises[0].sets[1].rep_range).toEqual({ start: 5, end: 8 })
    expect(routine.exercises[1].sets.map((s) => s.weight_kg)).toEqual([35, 62.5, 62.5, 62.5])
    const returned: Routine = {
      ...routine,
      id: 'copy-1',
      exercises: routine.exercises.map((e, i) => ({
        ...e,
        index: i,
        title: source.exercises[i].title,
        sets: e.sets.map((s, j) => ({ ...s, index: j })),
      })),
    }
    expect(sameRoutine(routine, returned)).toBe(true)
    returned.exercises[0].sets[0].weight_kg = 1
    expect(sameRoutine(routine, returned)).toBe(false)
  })

  it('copies the last working set and preserves all warm-ups', () => {
    const { routine } = makeCopy(source, [{ index: 0, kind: 'sets', amount: 2 }], 1)
    expect(routine.exercises[0].sets.map((s) => s.weight_kg)).toEqual([40, 80, 80, 80, 80, 80, 80])
  })

  it('rejects unsupported source fields, duplicate or out-of-range edits and injected plans', () => {
    const request = { source, edits, increment: 2.5, confirmed: true }
    expect(copyRequest.safeParse(request).success).toBe(true)
    for (const change of [
      { confirmed: false },
      { source: { ...source, unknown: 'x' } },
      { edits: [] },
      { method: 'PUT' },
      { edits: [...edits, edits[0]] },
      { increment: 0 },
      ...[{ amount: 4 }, { amount: 0 }, { amount: 1.2 }, { index: 30 }, { kind: 'erase' }, { extra: 1 }].map(
        (e) => ({ edits: [{ ...edits[0], ...e }] }),
      ),
    ])
      expect(copyRequest.safeParse({ ...request, ...change }).success).toBe(false)
    const unsupported = structuredClone(source)
    unsupported.exercises[0].sets[1].rpe = 9
    expect(() => makeCopy(unsupported, edits, 1)).toThrow()
  })

  it('rejects no-op rounding, incomplete loads, drop sets and removing all working sets', () => {
    const curl = source.exercises[2]
    expect(() => applyEdits(curl, [{ index: 2, kind: 'load', amount: -1 }], 2.5)).toThrow(/unchanged/)
    expect(() => applyEdits(curl, [{ index: 2, kind: 'sets', amount: -3 }], 1)).toThrow(/at least one/)
    const broken = structuredClone(curl)
    broken.sets[0].weight_kg = null
    expect(() => applyEdits(broken, [{ index: 2, kind: 'load', amount: 10 }], 1)).toThrow(/positive/)
    broken.sets[1].type = 'dropset'
    expect(() => applyEdits(broken, [{ index: 2, kind: 'sets', amount: 1 }], 1)).toThrow(/drop sets/)
  })
})
