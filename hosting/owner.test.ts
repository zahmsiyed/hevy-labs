import { describe, it, expect } from 'vitest'
import { createHash, randomBytes } from 'node:crypto'
import { ownerPass } from './owner'
describe('owner browser access', () => {
  it('binds the browser to its project, key, invitation and deadline', () => {
    const token = randomBytes(32).toString('base64url'),
      key = randomBytes(32).toString('base64')
    const hash = createHash('sha256').update(token).digest('hex')
    const pass = ownerPass('gym-court', hash, key)
    expect(pass.issue('wrong')).toBeUndefined()
    const value = pass.issue(token)!
    expect(value).toContain('Secure; HttpOnly; SameSite=Lax')
    expect(value).not.toContain(token)
    expect(pass.check(value)).toBe(true)
    expect(pass.check(value.replace('=1', '=2'))).toBe(false)
    expect(ownerPass('rep-atlas', hash, key).check(value)).toBe(false)
    expect(ownerPass('gym-court', hash, key, Date.now() + 31 * 86400000).check(value)).toBe(false)
    expect(ownerPass('gym-court', 'a'.repeat(64), key).check(value)).toBe(false)
  })
})
