import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import type { IncomingMessage } from 'node:http'

const digest = (value: string) => createHash('sha256').update(value).digest('hex')
const equal = (a: string, b: string) =>
  a.length === b.length &&
  /^[0-9a-f]{64}$/.test(a) &&
  /^[0-9a-f]{64}$/.test(b) &&
  timingSafeEqual(Buffer.from(a), Buffer.from(b))
const cookie = '__Host-lift-owner'
const lifetime = 30 * 86400
export function ownerPass(slug: string, hash: string, key: string, now = Date.now()) {
  if (!/^[a-f0-9]{64}$/.test(hash) || Buffer.from(key, 'base64').length !== 32)
    throw Error('Owner settings missing')
  function sign(until: string) {
    return createHmac('sha256', Buffer.from(key, 'base64'))
      .update(['owner-v1', slug, hash, until].join(':'))
      .digest('hex')
  }
  return {
    issue(invite: unknown) {
      if (typeof invite !== 'string' || !/^[\w-]{43}$/.test(invite) || !equal(digest(invite), hash)) return
      const until = String(now + lifetime * 1000)
      return (
        cookie +
        '=' +
        until +
        '.' +
        sign(until) +
        '; Max-Age=' +
        lifetime +
        '; Path=/; Secure; HttpOnly; SameSite=Lax'
      )
    },
    check(header = '') {
      const value = header
        .split(/;\s*/)
        .find((c) => c.startsWith(cookie + '='))
        ?.slice(cookie.length + 1)
      if (!value || !/^\d{13}\.[0-9a-f]{64}$/.test(value)) return false
      const [until, mac] = value.split('.')
      return Number(until) > now && equal(mac, sign(until))
    },
  }
}
export async function readInvite(req: IncomingMessage & { body?: unknown }) {
  if (
    req.headers['content-type']?.split(';')[0] !== 'application/x-www-form-urlencoded' ||
    Number(req.headers['content-length']) > 128
  )
    return
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body) && 'invite' in req.body)
    return req.body.invite
  let raw = ''
  if (typeof req.body === 'string' || Buffer.isBuffer(req.body)) raw = req.body.toString()
  else
    for await (const part of req) {
      raw += part
      if (raw.length > 128) return
    }
  return new URLSearchParams(raw).get('invite')
}
