import { ownerPass, readInvite } from './owner'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { type AppId } from '../packages/core/catalog'

// Constants are bound by the isolated build, never taken from a request.
declare const RELEASE_ID: AppId
declare const RELEASE_REVISION: string
declare const OWNER_TEST: boolean

async function initialize() {
  const env = process.env
  if (
    !OWNER_TEST ||
    env.VERCEL_ENV !== 'production' ||
    env.LIFT_STAGE !== 'owner-test' ||
    env.POLICY_APPROVED !== 'true' ||
    !env.HEVY_TEST_USERNAME?.trim() ||
    !env.HEVY_OWNER_HASH ||
    env.HEVY_OWNER_HASH.length < 32 ||
    !env.DATABASE_URL ||
    !env.HEVY_TOKEN_KEY
  )
    throw Error('Pilot inactive')
  const { buildGateway, parseClients } = await import('../services/gateway/server')
  const { postgres } = await import('../services/gateway/store')
  const db = new URL(env.DATABASE_URL)
  if (
    db.protocol !== 'postgresql:' ||
    db.port !== '5432' ||
    !db.hostname.endsWith('.pooler.supabase.com') ||
    !/^lift_runtime\.[a-z0-9]+$/.test(db.username) ||
    !db.password ||
    db.pathname !== '/postgres' ||
    db.search !== '?sslmode=verify-full'
  )
    throw Error('Invalid session pool')
  const apps = parseClients(JSON.parse(env.HEVY_APPS ?? '{}'))
  if (Object.keys(apps).length !== 1 || !apps[RELEASE_ID]) throw Error('Unexpected client')
  if (apps[RELEASE_ID]?.origin !== 'https://lift-' + RELEASE_ID + '.vercel.app') throw Error('Wrong host')
  const key = Buffer.from(env.HEVY_TOKEN_KEY, 'base64')
  if (key.length !== 32) throw Error('Invalid key')
  const store = await postgres(env.DATABASE_URL, true)
  try {
    const app = await buildGateway({
      apps,
      key,
      store,
      allowedUsername: env.HEVY_TEST_USERNAME,
      apiOnly: true,
      redPenWrites: false,
    })
    await app.ready()
    return app
  } catch (error) {
    await store.close()
    throw error
  }
}

let gateway: ReturnType<typeof initialize> | undefined

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  res.setHeader('Cache-Control', 'private, no-store')
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Referrer-Policy', 'no-referrer')
  const send = (status: number, data: object) => {
    res.statusCode = status
    res.end(req.method === 'HEAD' ? undefined : JSON.stringify(data))
  }
  const path = req.url?.split('?')[0]
  const root = '/' + RELEASE_ID + '/'
  const base = '/api' + root
  const read = req.method === 'GET' || req.method === 'HEAD'
  if (read && path === '/') {
    res.setHeader('Location', root)
    return send(307, {})
  }
  if (read && path === '/health')
    return send(200, {
      ok: true,
      app: RELEASE_ID,
      revision: RELEASE_REVISION,
      mode: OWNER_TEST ? 'owner-test' : 'sample',
    })
  if (!OWNER_TEST && read && path === base + 'session')
    return send(200, { configured: false, connected: false, writesEnabled: false })
  if (
    !OWNER_TEST ||
    !path?.startsWith(base) ||
    req.headers.host !== 'lift-' + RELEASE_ID + '.vercel.app' ||
    process.env.VERCEL_ENV !== 'production'
  )
    return send(404, { error: 'Page not found.' })
  const action = path.slice(base.length)
  if (!(
    (read && ['session', 'connect', 'callback', 'data'].includes(action)) ||
    (req.method === 'POST' && ['owner', 'disconnect'].includes(action))
  ))
    return send(404, { error: 'Page not found.' })
  try {
    const pass = ownerPass(RELEASE_ID, process.env.HEVY_OWNER_HASH ?? '', process.env.HEVY_TOKEN_KEY ?? '')
    if (action === 'owner') {
      const cookie = pass.issue(await readInvite(req))
      if (!cookie) return send(403, { error: 'Invalid owner pass.' })
      res.setHeader('Set-Cookie', cookie)
      res.setHeader('Location', root)
      return send(303, {})
    }
    if (!pass.check(req.headers.cookie)) {
      if (action === 'session')
        return send(200, { configured: false, connected: false, writesEnabled: false })
      if (action === 'callback') {
        res.setHeader('Location', root + '?auth=failed')
        return send(302, {})
      }
      if (action !== 'disconnect') return send(403, { error: 'Owner access required.' })
    }
    if (
      action === 'connect' &&
      (req.headers['sec-fetch-site'] !== 'same-origin' || req.headers['sec-fetch-mode'] !== 'navigate')
    )
      return send(403, { error: 'Use the connect button.' })
    delete req.headers.authorization
    gateway ??= initialize().catch((error) => {
      gateway = undefined
      throw error
    })
    const server = await gateway
    server.server.emit('request', req, res)
  } catch {
    send(503, { error: 'Account service unavailable.' })
  }
}
