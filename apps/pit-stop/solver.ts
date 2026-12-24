export interface Plate {
  mass: number
  pairs: number
}
export interface PlanInput {
  targets: number[]
  rack: Plate[]
  bar: number
  collars: number // Combined mass of both collars.
  current?: number[] // One sleeve, from the bar shoulder outwards.
}
export interface Step {
  target: number
  stack: number[]
  before: number[]
  add: number[]
  remove: number[]
  moves: number
}
export type Result =
  | { ok: true; steps: Step[]; moves: number; optimal: boolean }
  | { ok: false; reason: string; index?: number; alternatives?: number[] }

const scale = 10000
export function validMass(mass: number) {
  return Number.isFinite(mass) && mass >= 0 && mass <= 10000 && Number(mass.toFixed(4)) === mass
}
const integer = (mass: number) => Math.round(mass * scale)
const display = (mass: number) => mass / scale
export const maxPairs = 12
export const maxTargets = 60

export function transition(before: number[], after: number[]) {
  let fixed = 0
  while (fixed < before.length && fixed < after.length && before[fixed] === after[fixed]) fixed++
  const remove = before.slice(fixed).reverse()
  const add = after.slice(fixed)
  return { remove, add, moves: 2 * (remove.length + add.length) }
}

// Catalog all legal multisets first. Even when we bound permutation search,
// infeasible targets and their nearest alternatives are exact.
function inventory(rack: Plate[], base: number) {
  const loads = new Map<number, number[][]>()
  const stack: number[] = []
  function visit(i: number, mass: number) {
    if (i === rack.length) {
      const saved = loads.get(mass) ?? []
      saved.push([...stack])
      loads.set(mass, saved)
      return
    }
    const plate = rack[i]
    for (let n = 0; n <= plate.pairs; n++) {
      visit(i + 1, mass + 2 * integer(plate.mass) * n)
      stack.push(plate.mass)
    }
    stack.length -= plate.pairs + 1
  }
  visit(0, base)
  return loads
}

export function nearestLoads(rack: Plate[], bar: number, collars: number) {
  if (!validMass(bar) || !validMass(collars) || bar <= 0) return []
  return [...inventory(rack, integer(bar) + integer(collars)).keys()].map(display).sort((a, b) => a - b)
}

const permutationLimit = 4096
function permutations(choices: number[][]) {
  const rows: number[][] = []
  const prefix: number[] = []
  const sorted = choices.sort((a, b) => a.length - b.length)
  // Preserve one canonical representative of every multiset even if truncated.
  rows.push(...sorted)
  function visit(remaining: number[]): boolean {
    if (!remaining.length) {
      if (!prefix.some((x, i) => i > 0 && x > prefix[i - 1])) return true
      if (rows.length >= permutationLimit) return false
      rows.push([...prefix])
      return true
    }
    for (let i = 0; i < remaining.length; i++) {
      if (i && remaining[i] === remaining[i - 1]) continue
      prefix.push(remaining[i])
      const complete = visit([...remaining.slice(0, i), ...remaining.slice(i + 1)])
      prefix.pop()
      if (!complete) return false
    }
    return true
  }
  const complete = sorted.every(visit)
  return { rows, complete }
}

interface Path {
  stack: number[]
  cost: number
  previous?: Path
}
interface Trie {
  next: Map<number, Trie>
  cheapest: Path
}

// For an old stack A and a new stack B the cost on one sleeve is
// |A| + |B| - 2 × longestCommonPrefix(A,B). At each prefix retain the
// cheapest previous path including |A|. Query every prefix of B. Its best
// predecessor is covered at the exact depth where their common prefix ends.
function advance(paths: Path[], stacks: number[][]): Path[] {
  const root: Trie = { next: new Map(), cheapest: paths[0] }
  const priced = (path: Path) => path.cost + path.stack.length
  for (const path of paths) {
    let node = root
    if (priced(path) < priced(root.cheapest)) root.cheapest = path
    for (const plate of path.stack) {
      let child: Trie | undefined = node.next.get(plate)
      if (!child) {
        child = { next: new Map(), cheapest: path }
        node.next.set(plate, child)
      } else if (priced(path) < priced(child.cheapest)) child.cheapest = path
      node = child
    }
  }
  return stacks.map((stack) => {
    let previous = root.cheapest
    let cost = priced(previous) + stack.length
    let node = root
    for (let i = 0; i < stack.length; i++) {
      const next: Trie | undefined = node.next.get(stack[i])
      if (!next) break
      node = next
      const alt = priced(node.cheapest) + stack.length - 2 * (i + 1)
      if (alt < cost) {
        previous = node.cheapest
        cost = alt
      }
    }
    return { previous, cost, stack }
  })
}

export function solve({ targets, rack, bar, collars, current = [] }: PlanInput): Result {
  if (!validMass(bar) || bar <= 0 || !validMass(collars))
    return { ok: false, reason: 'Check the bar and collar weights. Use up to four decimal places.' }
  if (!targets.length || targets.length > maxTargets)
    return { ok: false, reason: 'Plan between 1 and ' + maxTargets + ' sets.' }
  if (
    rack.length > 8 ||
    new Set(rack.map((p) => p.mass)).size !== rack.length ||
    rack.some((p) => !validMass(p.mass) || p.mass <= 0 || !Number.isInteger(p.pairs) || p.pairs < 0) ||
    rack.reduce((n, p) => n + p.pairs, 0) > maxPairs
  )
    return { ok: false, reason: 'Use up to 12 pairs across 8 distinct plate sizes.' }
  if (current.length > maxPairs || current.some((mass) => !validMass(mass) || mass <= 0))
    return { ok: false, reason: 'Check the current stack on the bar.' }

  const base = integer(bar) + integer(collars)
  const loads = inventory(
    [...rack].sort((a, b) => b.mass - a.mass),
    base,
  )
  const available = [...loads.keys()].sort((a, b) => a - b)
  const max = available[available.length - 1]
  const cache = new Map<number, ReturnType<typeof permutations>>()
  let optimal = true
  let paths: Path[] = [{ stack: current, cost: 0 }]
  for (const [index, target] of targets.entries()) {
    if (!validMass(target) || target <= 0)
      return { ok: false, index, reason: 'Enter a positive set weight with up to four decimal places.' }
    const mass = integer(target)
    const choices = loads.get(mass)
    if (!choices) {
      const reason =
        mass < base
          ? 'The bar and collars alone exceed this target.'
          : mass > max
            ? 'This target exceeds the weight of all available pairs and the bar.'
            : 'No symmetric combination of available pairs makes this target.'
      const lower = available.findLast((value) => value < mass)
      const upper = available.find((value) => value > mass)
      return {
        ok: false,
        index,
        reason,
        alternatives: [lower, upper].filter((v): v is number => v != null).map(display),
      }
    }
    const arrangements = cache.get(mass) ?? permutations(choices)
    cache.set(mass, arrangements)
    if (!arrangements.complete) optimal = false
    paths = advance(paths, arrangements.rows)
  }
  let path = paths.reduce((best, current) => (current.cost < best.cost ? current : best))
  const moves = 2 * path.cost
  const steps: Step[] = []
  while (path.previous) {
    const { stack, previous } = path
    const before = previous.stack
    steps.push({
      target: targets[targets.length - 1 - steps.length],
      before,
      stack,
      ...transition(before, stack),
    })
    path = previous
  }
  return { ok: true, steps: steps.reverse(), moves, optimal }
}
