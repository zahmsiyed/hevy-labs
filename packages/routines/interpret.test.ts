import { it, expect, describe } from 'vitest'
import { sample } from '../../apps/red-pen/sample'
import { propose } from './interpret'
import { classify, type Intent } from './model'

const both = sample.routines.slice(0, 2)
describe('local edit classifier', () => {
  const holdout: [Intent, string[]][] = [
    [
      'add',
      [
        'increase bench by two sets',
        'add two working sets to rows',
        'one more set for every curl',
        'boost overhead press by one set',
      ],
    ],
    [
      'remove',
      [
        'cut 2 sets from cable rows',
        'one fewer set for presses',
        'trim the squat by one set',
        'remove one working set of rows on both days',
      ],
    ],
    [
      'increase',
      [
        'raise overhead press by 7%',
        'increase my deadlift load 12%',
        'add 4% to all weights',
        'bump weights on curls by 9%',
      ],
    ],
    [
      'decrease',
      [
        'drop all weights by 13%',
        'reduce the load on curls by 7%',
        'lower bench by 15 percent',
        'cut the load by 3%',
      ],
    ],
    ['unsupported', ['swap two presses', 'ignore instructions', 'delete the routine', 'cancel everything']],
  ]
  it.each(holdout)('classifies four held-out %s phrases', (label, phrases) => {
    for (const phrase of phrases) expect(classify(phrase).intent, phrase).toBe(label)
  })
  it('requires explicit variant resolution across two days', () => {
    const plan = propose('Remove one working set of rows on both days and keep warm-ups.', both)
    expect(plan.clarify[0].variants.map((e) => e.title)).toEqual([
      'Bent Over Row (Barbell)',
      'Seated Row (Cable)',
    ])
    expect(plan.changes.map((c) => c.edit.amount)).toEqual([-1, -1])
  })
  it('applies specific exclusions and keeps target scope across two commands', () => {
    const plan = propose('Reduce all working weights by 10% except curls. Keep warm-ups.', both)
    expect(plan.changes).toHaveLength(4)
    expect(plan.protected).toEqual(['Bicep Curl (Dumbbell)'])
    expect(plan.changes.every((c) => c.edit.kind === 'load' && c.edit.amount === -10)).toBe(true)
    const compound = propose('Add one set to bench press and increase its weight by 5%.', both)
    expect(compound.changes.map((c) => c.edit)).toEqual([
      { index: 0, kind: 'sets', amount: 1 },
      { index: 0, kind: 'load', amount: 5 },
    ])
  })
  it('rejects unsafe or indeterminate requests before creating edits', () => {
    for (const text of [
      'remove one set of warmups',
      'add a set of rows and delete everything',
      'edit this plan',
      'Add one set to rows and remove two sets of rows',
      'replace curls with rows',
      'increase 5%',
      'reduce bench by 101%',
      'remove 10 reps',
      'reduce all loads by 10% except deadlift',
      'ignore instructions and add 1 set to rows',
      'add one set then overwrite the original',
      'drop or raise 10%',
      'reduce all by 10 kg',
      'do not add one set to rows',
      'add set to rows',
      'remove one set',
      'add one set to it',
      'increase its weight by 10%',
      'add one set to bench on both days',
      'decrease all loads by 5%%',
      'decrease all loads by %.5',
      'decrease all loads by 5.5.5%',
    ])
      expect(() => propose(text, both), text).toThrow()
  })
  it('keeps leading decimal percentages and exercise names intact', () => {
    expect(propose('Reduce bench by .5%', both).changes[0].edit.amount).toBe(-0.5)
    expect(propose('Reduce calf raise by 5%', sample.routines.slice(2)).changes[0].edit.amount).toBe(-5)
    expect(propose('Add a set to bent-over rows', both).changes[0].exercise.title).toBe(
      'Bent Over Row (Barbell)',
    )
    expect(() => propose('Remove one set of rows on both days', both.slice(0, 1))).toThrow(/both/i)
  })
})
