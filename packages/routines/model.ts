// This model only sees a bag of words from one instruction at a time.
// Names, routine contents and historical records are never training inputs.
import weights from './weights.json'

export const classes = ['add', 'remove', 'increase', 'decrease', 'unsupported'] as const
export type Intent = (typeof classes)[number]

export function features(phrase: string) {
  const tokens =
    phrase
      .toLowerCase()
      .replace(/\d+(?:\.\d+)?|\b(?:one|two|three|ten)\b/g, ' # ')
      .replace(/\bpercent\b/g, ' % ')
      .match(/[a-z]+|[%#]/g) ?? []
  return [...new Set(tokens)]
}

type Weights = Record<string, number[]>
export function classify(phrase: string, model: Weights = weights) {
  const scores = [...model.bias]
  for (const word of features(phrase)) {
    if (!Object.hasOwn(model, word) || word === 'bias') continue
    for (let i = 0; i < scores.length; i++) scores[i] += model[word][i]
  }
  const peak = Math.max(...scores)
  const sum = scores.reduce((v, n) => v + Math.exp(n - peak), 0)
  return { intent: classes[scores.indexOf(peak)], score: 1 / sum }
}
