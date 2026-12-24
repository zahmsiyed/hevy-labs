import { createCipheriv, createDecipheriv, createHmac, randomBytes, hkdfSync } from 'node:crypto'

export const randomHandle = () => randomBytes(32).toString('base64url')

export function vault(key: Buffer) {
  if (key.byteLength !== 32) throw new Error('Expected a 32-byte gateway key')
  const derive = (purpose: string) => Buffer.from(hkdfSync('sha256', key, '', 'hevy-v1/' + purpose, 32))
  const lookup = derive('lookup')
  const secret = derive('storage')
  return {
    id(...items: string[]) {
      return createHmac('sha256', lookup).update(JSON.stringify(items)).digest('base64url')
    },
    seal(binding: string, value: unknown) {
      const iv = randomBytes(12)
      const cipher = createCipheriv('aes-256-gcm', secret, iv)
      cipher.setAAD(Buffer.from(binding))
      const encrypted = Buffer.concat([cipher.update(JSON.stringify(value)), cipher.final()])
      return Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString('base64')
    },
    open(binding: string, sealed: string): unknown {
      const bytes = Buffer.from(sealed, 'base64')
      const cipher = createDecipheriv('aes-256-gcm', secret, bytes.subarray(0, 12))
      cipher.setAuthTag(bytes.subarray(12, 28))
      cipher.setAAD(Buffer.from(binding))
      return JSON.parse(Buffer.concat([cipher.update(bytes.subarray(28)), cipher.final()]).toString())
    },
  }
}
export type Vault = ReturnType<typeof vault>
