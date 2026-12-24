import { z } from 'zod'
import type { AppProps } from '../../packages/core/types'
import type { Profile, Tags } from './history'

const key = z
  .string()
  .min(1)
  .max(128)
  .refine((s) => !Object.hasOwn(Object.prototype, s))
const shape = z.strictObject({
  format: z.literal('LocoLift/1'),
  mode: z.enum(['sample', 'connected']),
  profiles: z
    .array(
      z.strictObject({
        name: z.string().trim().min(1).max(26),
        machines: z.record(
          key,
          z.strictObject({
            label: z.string().max(60),
            setup: z.string().max(120),
            available: z.boolean(),
            alternative: z.string().max(128),
          }),
        ),
      }),
    )
    .min(2)
    .max(4),
  tags: z.record(key, z.number().int().nonnegative().max(3)),
})
export function uniqueNames(names: string[]) {
  const clean = names.map((n) => n.trim().toLowerCase())
  return clean.every(Boolean) && new Set(clean).size === clean.length
}
export function backup(mode: AppProps['mode'], profiles: Profile[], tags: Tags) {
  return JSON.stringify(shape.parse({ format: 'LocoLift/1', mode, profiles, tags }))
}
export function restore(
  text: string,
  { mode, workouts, routines }: Pick<AppProps, 'mode' | 'workouts' | 'routines'>,
) {
  const data = shape.parse(JSON.parse(text))
  const visits = new Set(workouts.map((w) => w.id))
  const lifts = new Set(
    [...workouts, ...routines].flatMap((r) => r.exercises.map((e) => e.exercise_template_id)),
  )
  if (data.mode !== mode || !uniqueNames(data.profiles.map((p) => p.name)))
    throw Error('Incompatible profiles')
  const tagged = Object.entries(data.tags)
  if (tagged.some(([, n]) => n >= data.profiles.length)) throw Error('Unknown gym')
  const tags = Object.fromEntries(tagged.filter(([id]) => visits.has(id)))
  if (tagged.length && !Object.keys(tags).length) throw Error('Unrecognized workouts')
  const profiles = data.profiles.map((p) => ({
    name: p.name,
    machines: Object.fromEntries(
      Object.entries(p.machines)
        .filter(([id]) => lifts.has(id))
        .map(([id, m]) => [
          id,
          { ...m, alternative: lifts.has(m.alternative) && m.alternative !== id ? m.alternative : '' },
        ]),
    ),
  }))
  return { profiles, tags }
}
