import type { Workout } from '../../packages/core/types'

export interface Preferences {
  labels: string[]
  start: number
  zone: string
}
export type Overrides = Map<string, number>
export const UNKNOWN = -1
export const EXTRA = -2
export interface Entry {
  workout: Workout
  day: number
  index: number
  label: number
  reason: string
  extra: boolean
}

export interface Cycle {
  slots: (Entry | null)[]
  extras: Entry[]
  first: number
  last: number
}
export interface Week {
  first: number
  days: Entry[][]
}

const dayMs = 86400000

const withYear = new Intl.DateTimeFormat('en-US', {
  timeZone: 'UTC',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})
const withoutYear = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', day: 'numeric', month: 'short' })
export const yearAt = (day: number) => new Date(day * dayMs).getUTCFullYear()
export const dateAt = (day: number) => new Date(day * dayMs).getUTCDate()
export function dateText(day: number, year = false) {
  return (year ? withYear : withoutYear).format(day * dayMs)
}
function tokens(s: string) {
  return (
    ' ' +
    s
      .toLowerCase()
      .replace(/[^\p{Letter}\p{Number}]+/gu, ' ')
      .trim() +
    ' '
  )
}
export function parseLabels(input: string) {
  const labels = input.split(',').map((s) => s.trim())
  const keys = labels.map(tokens)
  return labels.length >= 2 &&
    labels.length <= 6 &&
    new Set(keys).size === keys.length &&
    keys.every((key) => key.trim() && !['extra', 'unclassified', 'other', 'missing'].includes(key.trim())) &&
    labels.every((label) => label.length <= 22)
    ? labels
    : null
}

// Use civil dates for the calendar and elapsed timestamps for the interval.
function dayAt(time: Date, formatter: Intl.DateTimeFormat) {
  const parts = Object.fromEntries(formatter.formatToParts(time).map((p) => [p.type, p.value]))
  return Date.UTC(+parts.year, +parts.month - 1, +parts.day) / dayMs
}

export function buildTimeline(workouts: Workout[], prefs: Preferences, overrides: Overrides) {
  const { labels, start, zone } = prefs
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: zone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  })
  const seen = new Set<string>()
  const sorted = workouts
    .filter((workout) => {
      if (seen.has(workout.id) || !Number.isFinite(Date.parse(workout.start_time))) return false
      seen.add(workout.id)
      return true
    })
    .sort((a, b) => Date.parse(a.start_time) - Date.parse(b.start_time) || a.id.localeCompare(b.id))
  const entries = sorted.map((workout, index): Entry => {
    const title = tokens(workout.title)
    const matches = labels
      .map((label, i) => (title.includes(tokens(label)) ? i : UNKNOWN))
      .filter((v) => v >= 0)
    const automatic = matches.length === 1 ? matches[0] : UNKNOWN
    const day = dayAt(new Date(workout.start_time), formatter)
    return {
      workout,
      day,
      index,
      label: overrides.get(workout.id) ?? automatic,
      extra: false,
      reason: overrides.has(workout.id)
        ? 'Your correction'
        : automatic >= 0
          ? 'The workout title includes “' + labels[automatic] + '”.'
          : 'No clear title or exercise match.',
    }
  })
  // Compare to unambiguous titles and manual anchors only. Inference must not
  // amplify a mistaken suggestion through a chain of later suggestions.
  const sets = entries.map(
    (e) => new Set(e.workout.exercises.map((ex) => ex.exercise_template_id).filter(Boolean)),
  )
  const anchors = entries.filter((e) => e.label >= 0)
  for (const e of entries) {
    if (e.label !== UNKNOWN || overrides.has(e.workout.id)) continue
    const own = sets[e.index]
    let best = 0,
      suggestion = UNKNOWN,
      reason = e.reason
    for (const other of anchors) {
      const examples = sets[other.index]
      let same = 0
      for (const id of own) if (examples.has(id)) same++
      const union = examples.size + own.size - same
      if (same < 2 || same * 2 < union) continue
      const score = same / union
      if (score > best) {
        best = score
        suggestion = other.label
        reason =
          same +
          ' of ' +
          union +
          ' exercise templates overlap with “' +
          other.workout.title +
          '” on ' +
          dateText(other.day, true) +
          '.'
      } else if (score === best && other.label !== suggestion) suggestion = UNKNOWN
    }
    if (suggestion >= 0) {
      e.label = suggestion
      e.reason = reason
    }
  }
  const weeks = new Map<number, Week>()
  const cycles: Cycle[] = []
  let cursor = -1
  for (const e of entries) {
    const first = e.day - ((((e.day + 4 - start) % 7) + 7) % 7)
    const week = weeks.get(first) ?? { first, days: Array.from({ length: 7 }, () => [] as Entry[]) }
    week.days[e.day - first].push(e)
    weeks.set(first, week)
    if (!cycles.length || (e.label >= 0 && e.label < cursor)) {
      cycles.push({ slots: Array(labels.length).fill(null), extras: [], first: e.day, last: e.day })
      cursor = -1
    }
    const row = cycles.at(-1)!
    row.last = e.day
    if (e.label < 0 || e.label === cursor) {
      e.extra = e.label === EXTRA || e.label >= 0
      row.extras.push(e)
    } else {
      row.slots[e.label] = e
      cursor = e.label
    }
  }
  const longest = entries.slice(1).reduce((best: Entry | undefined, entry) => {
    return !best || interval(entries, entry) > interval(entries, best) ? entry : best
  }, undefined)
  return { entries, weeks: [...weeks.values()], cycles, longest, omitted: workouts.length - entries.length }
}
export function interval(entries: Entry[], e: Entry) {
  return e.index === 0
    ? 0
    : Date.parse(e.workout.start_time) - Date.parse(entries[e.index - 1].workout.start_time)
}
export function span(ms: number) {
  const hours = Math.floor(ms / 3600000)
  const minutes = Math.floor((ms % 3600000) / 60000)
  if (!hours) return minutes ? minutes + ' min' : ms ? 'Under 1 min' : 'Same time'
  if (hours < 24) return hours + 'h' + (minutes ? ' ' + minutes + 'm' : '')
  return Math.floor(hours / 24) + 'd' + (hours % 24 ? ' ' + (hours % 24) + 'h' : '')
}
