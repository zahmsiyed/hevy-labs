import type { Exercise, Routine } from '../core/types'
import type { Edit } from './copy'
import { classify } from './model'

const numberWords: Record<string, string> = {
  one: '1',
  two: '2',
  three: '3',
  five: '5',
  ten: '10',
  fifteen: '15',
  twenty: '20',
}
const action =
  /\b(add|increase|raise|bump|boost|up|remove|decrease|drop|reduce|cut|lower|trim|subtract|more|extra|additional|less|fewer|heavier|lighter|deload)\b/g
const scope =
  /\b(the|a|an|all|each|both|day|days|every|exercise|exercises|workout|workouts|selected|routine|routines|everything|my|on|of|at|by|for|to|from|please|across|and|lift|lifts|in|only|its|their|them|these|it|give|make)\b/g
const words = (s: string) => s.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []
function normalize(word: string) {
  if (word === 'rowing') return 'row'
  return word.replace(/sses$/, 'ss').replace(/([^s])s$/, '$1')
}

function target(value: string, previous?: string) {
  let phrase = value
    .replace(action, ' ')
    .replace(/\b(working|set|sets|weight|weights|load|loads)\b/g, ' ')
    .replace(/\d+(?:\.\d+)?%?/g, ' ')
  if (/\b(its|their|them|these|it)\b/.test(phrase)) {
    if (previous === undefined) throw new Error('Name the exercise before referring to it.')
    if (words(phrase.replace(scope, ' ')).length) throw new Error('Name one target for each edit.')
    return previous
  }
  phrase = phrase.replace(scope, ' ')
  return words(phrase).join(' ')
}
function matches(e: Exercise, query: string) {
  const name = words(e.title).map(normalize)
  return words(query).every((word) => name.includes(normalize(word)))
}

export type Suggestion = {
  query: string
  routine: Routine
  exercise: Exercise
  edit: Edit
  key: string
}
export type Proposal = {
  changes: Suggestion[]
  clarify: { phrase: string; variants: Exercise[] }[]
  protected: string[]
}
export function propose(instruction: string, routines: Routine[]): Proposal {
  if (!routines.length || routines.length > 2) throw new Error('Select one or two routines first.')
  if (!instruction.trim() || instruction.length > 400)
    throw new Error('Write one short instruction to begin.')
  const text = instruction
    .trim()
    .toLowerCase()
    .replace(/(?<=\p{L})-(?=\p{L})/gu, ' ')
    // In exercise names these nouns would otherwise be read as instructions.
    .replace(/\b(calf|lateral|front|rear|leg|knee|toe) raise\b/g, '$1 raises')
    .replace(/\b(pull|push|chin|step) up\b/g, '$1 ups')
    .replace(/(?<!\S)\.(?=\d)/g, '0.')
    .replace(/\b(one|two|three|five|ten|fifteen|twenty)\b/g, (n) => numberWords[n])
    .replace(/\b(?:a|an) (?=(?:working )?set\b)/g, '1 ')
    .replace(/\bpercent\b/g, '%')
    .replace(/\s+%/g, '%')
    .replace(/warm[ -]?ups?/g, 'warmups')
  if (
    /[^\p{L}\d %.,;\n()]|(?<!\d)\.\d|(?<!\d)%|%\d/u.test(text) ||
    /\b(never|not|don|ignore|override|delete|write|overwrite|change|instead|reps?|minutes?|seconds?|rest|kg|lbs?|save|routine id)\b/.test(
      text,
    )
  ) {
    throw new Error('Use working set changes or weight percentages only. Keep other requests separate.')
  }
  // Protected clauses apply to the whole instruction. They cannot grant write access.
  const clauses = text.split(/\s*(?:[,;\n]|\.(?!\d)|\band\b|\bthen\b|\bbut\b)\s*/).filter(Boolean)
  let exclusion = ''
  const commands: string[] = []
  for (const clause of clauses) {
    const keep = clause.match(
      /^(?:keep|preserve|leave|except|exclude|skip) (.+?)(?: unchanged| alone| intact| as is)?$/,
    )
    if (keep?.[1] === 'warmups' || keep?.[1] === 'all warmups') continue
    if (/\bwarmups\b/.test(clause))
      throw new Error('Warm-ups are protected. Ask for a working set change instead.')
    const [command, except, ...extra] = clause.split(/\s+(?:except|excluding|apart from)\s+/)
    if (keep || except) {
      const query = keep?.[1] ?? except
      if (extra.length || exclusion || query.match(action) || /\d/.test(query))
        throw new Error('Use one named exclusion, such as “except curls”.')
      exclusion = target(query)
      if (!exclusion) throw new Error('Name a specific exercise to exclude.')
    }
    if (!keep) commands.push(command)
  }
  if (!commands.length || commands.length > 2)
    throw new Error('Give one or two edits. Separate them with “and”.')
  const candidates = routines.flatMap((routine) =>
    routine.exercises.map((exercise) => ({ routine, exercise })),
  )
  const protectedNames = exclusion
    ? [...new Set(candidates.filter((c) => matches(c.exercise, exclusion)).map((c) => c.exercise.title))]
    : []
  if (exclusion && !protectedNames.length)
    throw new Error('The excluded exercise was not found. Check its name before continuing.')
  const result: Proposal = { changes: [], clarify: [], protected: protectedNames }
  let previous: string | undefined
  for (const command of commands) {
    const quantities = command.match(/\d+(?:\.\d+)?%?/g)
    const verbs = command.match(action)
    if (quantities?.length !== 1 || verbs?.length !== 1)
      throw new Error('Use one action and amount per edit. Try “Remove one set from rows”.')
    const { intent, score } = classify(command)
    if (intent === 'unsupported' || score < 0.65)
      throw new Error('The local model is unsure. Try “Reduce all weights by 10%”.')
    const kind = intent === 'add' || intent === 'remove' ? 'sets' : 'load'
    const quantity = parseFloat(quantities[0])
    const asPercent = quantities[0].endsWith('%')
    if (
      kind === 'load' &&
      (!asPercent ||
        quantity < 0.1 ||
        quantity > 50 ||
        (/\bsets?\b/.test(command) && !/\b(?:weights?|loads?)\b/.test(command)))
    )
      throw new Error('Use a weight change from 0.1% to 50%.')
    if (
      kind === 'sets' &&
      (asPercent || !Number.isInteger(quantity) || quantity < 1 || quantity > 3 || !/\bsets?\b/.test(command))
    )
      throw new Error('Add or remove one to three working sets.')
    const decreasing = intent === 'remove' || intent === 'decrease'
    if (
      decreasing !==
      /^(remove|decrease|drop|reduce|cut|lower|trim|subtract|less|fewer|lighter|deload)$/.test(verbs[0])
    )
      throw new Error('The direction is unclear. Try “Remove one set from rows”.')
    const amount = decreasing ? -quantity : quantity
    const query: string = target(command, previous)
    if (!query && !/\b(all|everything|every|each|deload|its|their|them|these|it)\b/.test(command))
      throw new Error('Name an exercise or say “all” to edit every selected exercise.')
    previous = query
    const matchesTarget = candidates.filter(
      ({ exercise }) => matches(exercise, query) && (!exclusion || !matches(exercise, exclusion)),
    )
    if (!matchesTarget.length)
      throw new Error('No matching exercises. Check the routine selection and use a name shown in the list.')
    if (
      /\bboth (days|routines|workouts)\b/.test(command) &&
      new Set(matchesTarget.map((c) => c.routine.id)).size !== 2
    )
      throw new Error('“Both” needs a matching exercise in each of two selected routines.')
    const variants = [
      ...new Map(matchesTarget.map(({ exercise }) => [exercise.exercise_template_id, exercise])).values(),
    ]
    if (query && variants.length > 1 && !result.clarify.some((c) => c.phrase === query))
      result.clarify.push({ phrase: query, variants })
    for (const { routine, exercise } of matchesTarget) {
      const key = JSON.stringify([routine.id, exercise.index, kind])
      if (result.changes.some((c) => c.key === key))
        throw new Error('Two edits affect the same field. Combine them into one change.')
      result.changes.push({ key, query, exercise, routine, edit: { index: exercise.index, kind, amount } })
    }
  }
  return result
}
