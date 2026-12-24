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
export function history(workouts: Workout[], tags: Tags, id: string) {
  const rows = new Map<string, { date: string; id: string; kg: number; gym: number | null }>()
  for (const { exercise, session, set } of attempts(workouts)) {
    if (exercise.exercise_template_id !== id || set.weight_kg <= 0) continue
    const best = rows.get(session.id)
    if (!best || set.weight_kg > best.kg)
      rows.set(session.id, {
        date: session.start_time,
        id: session.id,
        kg: set.weight_kg,
        gym: Object.hasOwn(tags, session.id) ? tags[session.id] : null,
      })
  }
  return [...rows.values()]
}
export function getMachine(profile: Profile, id: string) {
  return Object.hasOwn(profile.machines, id) ? profile.machines[id] : machine()
}
export function adapted(profile: Profile, gym: number, ids: string[], workouts: Workout[], tags: Tags) {
  return ids.map((id) => {
    const selected = getMachine(profile, id)
    const target = selected.available ? id : selected.alternative
    const setup = getMachine(profile, target)
    const usable = target && setup.available
    const last = usable
      ? history(workouts, tags, target)
          .filter((t) => t.gym === gym)
          .at(-1)
      : undefined
    return { id, target: usable ? target : null, setup: usable ? setup : undefined, last }
  })
}
