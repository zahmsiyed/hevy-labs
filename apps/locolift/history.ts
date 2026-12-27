import { attempts } from '../../packages/training/history'
import type { Workout } from '../../packages/core/types'

export type Profile = { name: string; machines: Record<string, Machine> }
export type Machine = { label: string; setup: string; available: boolean; alternative: string }
export type Tags = Record<string, number>
export const machine = (label = '', setup = '', alternative = ''): Machine => ({
  label,
  setup,
  available: !alternative,
  alternative,
})
export const sampleGyms: Profile[] = [
  {
    name: 'Harbor Club',
    machines: {
      'Chest Press': machine('Hammer Strength', 'Seat 4 · Neutral grip'),
      'Lat Pulldown': machine('Cable stack', 'Wide bar · Knee pad 3'),
      'Pec Deck': machine('Fly station', 'Seat 2'),
      'Leg Press': machine('45° sled', 'Backrest 3'),
    },
  },
  {
    name: 'Summit Gym',
    machines: {
      'Chest Press': machine('Technogym', 'Seat 6 · Wide grip'),
      'Lat Pulldown': machine('Lat station', 'Handles · Pad 5'),
      'Pec Deck': machine('', '', 'Cable Fly'),
      'Leg Press': machine('Seated press', 'Position 5'),
    },
  },
]
export function tagVisits(tags: Tags, ids: string[], gym: number | null) {
  const next = { ...tags }
  for (const id of ids) {
    if (gym === null) delete next[id]
    else next[id] = gym
  }
  return next
}
interface Visit {
  date: string
  id: string
  kg: number
}
type VisitIndex = Map<string, Map<string, Visit>>
// Build once per loaded history. Keep gym assignments out of the index so
// edits, undo and restored settings always use the current tags.
export function visitIndex(workouts: Workout[]): VisitIndex {
  const byMachine: VisitIndex = new Map()
  for (const { exercise, session, set } of attempts(workouts)) {
    if (set.weight_kg <= 0) continue
    const id = exercise.exercise_template_id
    let rows = byMachine.get(id)
    if (!rows) {
      rows = new Map()
      byMachine.set(id, rows)
    }
    // attempts() is chronologically ordered. Map replacement retains the
    // visit's original position, even when several visits share a timestamp.
    const best = rows.get(session.id)
    if (!best || set.weight_kg > best.kg)
      rows.set(session.id, { date: session.start_time, id: session.id, kg: set.weight_kg })
  }
  return byMachine
}
export function history(source: Workout[] | VisitIndex, tags: Tags, id: string) {
  const data = Array.isArray(source) ? visitIndex(source) : source
  const rows = data.get(id)
  return rows
    ? Array.from(rows.values(), (row) => ({
        ...row,
        gym: Object.hasOwn(tags, row.id) ? tags[row.id] : null,
      }))
    : []
}
export function getMachine(profile: Profile, id: string) {
  return Object.hasOwn(profile.machines, id) ? profile.machines[id] : machine()
}
export function adapted(
  profile: Profile,
  gym: number,
  ids: string[],
  source: Workout[] | VisitIndex,
  tags: Tags,
) {
  const data = Array.isArray(source) ? visitIndex(source) : source
  return ids.map((id) => {
    const selected = getMachine(profile, id)
    const target = selected.available ? id : selected.alternative
    const setup = getMachine(profile, target)
    const usable = target && setup.available
    const last = usable ? history(data, tags, target).findLast((t) => t.gym === gym) : undefined
    return { id, target: usable ? target : null, setup: usable ? setup : undefined, last }
  })
}
