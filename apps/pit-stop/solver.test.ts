import { describe, it, expect } from 'vitest'
import * as fc from 'fast-check'
import { solve, transition, type PlanInput } from './solver'

const config: PlanInput = {
  targets: [60, 80, 100, 100, 80, 60],
  bar: 20,
  collars: 0,
  rack: [
    { mass: 20, pairs: 2 },
    { mass: 10, pairs: 2 },
  ],
}

// Independent small oracle enumerates every sequence of legal one-sleeve
// stacks. Cost is measured by actually popping plates until the stacks agree.
function oracle(input: PlanInput) {
  const stacks: number[][] = []
  function permute(stack: number[], remaining: number[]) {
    stacks.push(stack)
    remaining.forEach((mass, i) =>
      permute(
        stack.concat(mass),
        remaining.filter((_, j) => j !== i),
      ),
    )
  }
  permute(
    [],
    input.rack.flatMap((p) => Array(p.pairs).fill(p.mass)),
  )
  function visit(i: number, old: number[]): number {
    if (i === input.targets.length) return 0
    let best = Infinity
    for (const stack of stacks) {
      if (input.bar + input.collars + 2 * stack.reduce((sum, v) => sum + v, 0) !== input.targets[i]) continue
      const preserved = [...old]
      while (preserved.some((mass, index) => mass !== stack[index])) preserved.pop()
      const changes = 2 * (old.length - preserved.length + (stack.length - preserved.length))
      best = Math.min(best, changes + visit(i + 1, stack))
    }
    return best
  }
  return visit(0, input.current ?? [])
}

describe('whole-session plate planning', () => {
  it('retains 10s instead of taking the fewest plates for a single set', () => {
    const plan = solve(config)
    expect(plan.ok).toBe(true)
    if (!plan.ok) throw Error()
    expect(plan.moves).toBe(10)
    expect(plan.steps[2].stack).toEqual([20, 10, 10])
    expect(plan.steps[3].moves).toBe(0)
    expect(plan.steps[4].remove).toEqual([10])
    const reduced = solve({
      ...config,
      targets: config.targets.slice(1),
      current: [20],
      rack: [config.rack[0], { mass: 10, pairs: 1 }],
    })
    expect(reduced).toMatchObject({ ok: true, optimal: true, moves: 12 })
  })
  it('respects outside-in removal when a loaded inner plate becomes unavailable', () => {
    expect(transition([10, 20, 5], [20, 5])).toEqual({ remove: [5, 20, 10], add: [20, 5], moves: 10 })
    expect(solve({ ...config, targets: [60], current: [10, 20], rack: [config.rack[0]] })).toMatchObject({
      ok: true,
      moves: 6,
    })
  })
  it('preserves decimals exactly, accounts for collars and explains impossibility', () => {
    const rack = [{ mass: 1.25, pairs: 1 }]
    expect(solve({ ...config, targets: [25], rack, collars: 2.5 })).toMatchObject({ ok: true, moves: 2 })
    expect(solve({ ...config, targets: [22.49], rack })).toMatchObject({
      ok: false,
      index: 0,
      alternatives: [20, 22.5],
    })
    expect(solve({ ...config, targets: [15] })).toMatchObject({ ok: false, alternatives: [20] })
    expect(solve({ ...config, targets: [62.50001] })).toMatchObject({ ok: false })
    expect(
      solve({ ...config, bar: 45, targets: [45, 135, 225], rack: [{ mass: 45, pairs: 2 }] }),
    ).toMatchObject({ ok: true, moves: 4 })
    expect(solve({ ...config, targets: [20], rack: [] })).toMatchObject({ ok: true, moves: 0 })
  })
  it('never claims optimality when the bounded permutation search is truncated', () => {
    const rack = [1, 2, 3, 4, 5, 6, 7, 8].map((mass) => ({ mass, pairs: 1 }))
    expect(solve({ ...config, targets: [92], rack })).toMatchObject({ ok: true, optimal: false, moves: 16 })
  })
  it('matches brute force for every three-set sequence on a small rack', () => {
    const rack = [1, 2, 3].map((mass) => ({ mass, pairs: 1 }))
    for (let a = 20; a <= 32; a += 2)
      for (let b = 20; b <= 32; b += 2)
        for (let c = 20; c <= 32; c += 2) {
          const input = { ...config, targets: [a, b, c], rack }
          expect(solve(input)).toMatchObject({ ok: true, moves: oracle(input), optimal: true })
        }
  })
  it('matches exhaustive sequences with repeated plates and nonempty starts', () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer({ min: 0, max: 6 }), { minLength: 1, maxLength: 4 }),
        fc.boolean(),
        (loads, loaded) => {
          const input = {
            ...config,
            rack: [
              { mass: 2, pairs: 2 },
              { mass: 1, pairs: 1 },
            ],
            targets: loads.map((n) => 20 + 2 * n),
            current: loaded ? [1, 2] : [],
          }
          const plan = solve(input)
          expect(plan.ok ? plan.moves : Infinity).toBe(oracle(input))
          if (plan.ok)
            for (const step of plan.steps) {
              expect(20 + step.stack.reduce((total, v) => total + 2 * v, 0)).toBe(step.target)
              for (const plate of input.rack)
                expect(step.stack.filter((v) => v === plate.mass).length).toBeLessThanOrEqual(plate.pairs)
            }
        },
      ),
    )
  })
})
