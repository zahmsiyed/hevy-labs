export const catalog = {
  'gym-court': {
    name: 'Gym Court',
    scopes: ['read-workout'],
    pitch: 'Stand trial for your gym habits, with witnesses and exhibits drawn from your own workouts.',
    version: '0.1.0',
  },
  'rep-atlas': {
    name: 'Rep Atlas',
    scopes: ['read-workout'],
    pitch: 'See which weights and rep ranges improved even when your heaviest lift stayed the same.',
    version: '0.1.0',
  },
  'pit-stop': {
    name: 'Pit Stop',
    scopes: ['read-routine'],
    pitch: 'Plan the fewest plate moves across a barbell routine using the plates actually available.',
    version: '0.1.0',
  },
  'gravity-ledger': {
    name: 'Gravity Ledger',
    scopes: ['read-workout'],
    pitch: 'Track added weight and total system load separately for strict weighted pull-ups and dips.',
    version: '0.1.0',
  },
  'missing-increment': {
    name: 'The Missing Increment',
    scopes: ['read-workout'],
    pitch: 'Find oversized jumps between weights and choose a practical target for your next session.',
    version: '0.1.0',
  },
  'red-pen': {
    name: 'Red Pen',
    scopes: ['modify-routine'],
    pitch: 'Turn coaching instructions into reviewable Hevy routine changes and approve each new copy.',
    version: '0.1.0',
  },
  'routine-proofreader': {
    name: 'Routine Proofreader',
    scopes: ['read-routine', 'read-workout'],
    pitch: 'Catch suspicious loads, duplicates and missing targets before starting a Hevy routine.',
    version: '0.1.0',
  },
  'first-dibs': {
    name: 'First Dibs',
    scopes: ['read-workout'],
    pitch: 'Compare a lift early and late in your sessions, then plan a personal exercise-order test.',
    version: '0.1.0',
  },
  locolift: {
    name: 'LocoLift',
    scopes: ['read-routine', 'read-workout'],
    pitch: 'Switch gyms and recover the right machine settings, previous loads and routine alternatives.',
    version: '0.1.0',
  },
  'moving-split': {
    name: 'The Moving Split',
    scopes: ['read-workout'],
    pitch: 'Turn irregular training weeks into a clear view of completed program cycles and gaps.',
    version: '0.1.0',
  },
} as const
export type AppId = keyof typeof catalog
