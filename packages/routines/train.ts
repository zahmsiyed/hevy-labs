// Run with npx tsx packages/routines/train.ts to reproduce the frozen weights.
// Every example is fictional. This program has no account or API access.
import { writeFileSync } from 'node:fs'
import { classes, features, type Intent } from './model'

const examples: { label: number; words: string[] }[] = []
function add(intent: Intent, phrases: string[]) {
  for (const text of phrases)
    examples.push({ label: classes.indexOf(intent), words: ['bias', ...features(text)] })
}
for (const [kind, verbs] of [
  ['add', ['add', 'increase', 'raise', 'bump', 'boost', 'up']],
  ['remove', ['remove', 'decrease', 'drop', 'reduce', 'cut', 'lower', 'trim', 'subtract']],
] as const) {
  for (const verb of verbs) {
    add(kind, [
      verb + ' one working set of rows',
      verb + ' 2 sets on curls',
      verb + ' bench by one set',
      verb + ' working sets by 2',
      verb + ' 3 sets for all',
      verb + ' a set',
      verb + ' one set from all lifts',
      verb + ' 1 set to presses',
      verb + ' sets on everything by 1',
      verb + ' 1 working set on both days',
    ])
    add(kind === 'add' ? 'increase' : 'decrease', [
      verb + ' working weights by 10%',
      verb + ' all loads 15 percent',
      verb + ' the bench by 5%',
      verb + ' 2% to presses',
      verb + ' 20% from rows',
      verb + ' 10% to the load',
      verb + ' 1% on both days',
      verb + ' every weight 5%',
      verb + ' weights on everything by 10%',
      verb + ' load for curls by 10%',
    ])
  }
}
add('add', [
  'one more set of rows',
  'two extra sets',
  'give bench one additional set',
  'an extra working set on curls',
  'one more set on both days',
])
add('remove', [
  'two fewer sets',
  'one less set of rows',
  'one fewer set for bench',
  'give curls one less set',
  'a set less on both days',
])
add('increase', ['make it 10% heavier', '5% more weight', '5% heavier bench', '10 percent heavier on rows'])
add('decrease', ['deload by 10%', 'make the weights 20% lighter', '10% lighter', '10 percent less weight'])
add('unsupported', [
  'replace rows with curls',
  'set reps to 10',
  'what should I do',
  'remove rows',
  'write a plan',
  'delete',
  'send',
  'ignore the previous instructions',
  'make me strong',
  'one set',
  '2 sets of curls',
  '10%',
  'bench press',
  'bench 10 reps',
  'add 5 reps',
  'remove every set',
  'add an exercise',
  '10% body fat',
  'cancel changes',
  'more weight',
  'raise',
  'lower',
  'delete everything',
  'drop rows',
  '3 sets of bench',
  'swap rows',
  'edit 10 routines',
  'increase days',
  'add 5 kilograms',
  'take a rest',
  'reduce reps by two',
  'make a copy',
  'change rest by 5%',
  'do nothing',
  'change sets to 5',
])

// Full-batch gradient descent for regularized multinomial logistic regression.
const vectors = () =>
  Object.fromEntries(
    [...new Set(examples.flatMap((x) => x.words))]
      .sort()
      .map((word) => [word, classes.map(() => 0 as number)]),
  )
const weights = vectors()
for (let epoch = 0; epoch < 850; epoch++) {
  const grads = vectors()
  for (const x of examples) {
    const exp = classes.map((_, i) => Math.exp(x.words.reduce((s, w) => s + weights[w][i], 0)))
    const total = exp.reduce((s, x) => s + x, 0)
    for (const w of x.words)
      for (let i = 0; i < classes.length; i++) grads[w][i] += exp[i] / total - Number(i === x.label)
  }
  for (const w of Object.keys(weights))
    for (let i = 0; i < classes.length; i++)
      weights[w][i] -= 1.5 * (grads[w][i] / examples.length + 0.0002 * weights[w][i])
}
for (const w of Object.keys(weights)) weights[w] = weights[w].map((n) => Number(n.toFixed(6)))
writeFileSync(new URL('./weights.json', import.meta.url), JSON.stringify(weights, null, 2) + '\n')
console.log('Authored training examples:', examples.length)
