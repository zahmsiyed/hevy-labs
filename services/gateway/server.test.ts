import { randomBytes } from 'node:crypto'
import { afterEach, describe, expect, it } from 'vitest'
import { Pool } from 'pg'
import type { FastifyInstance } from 'fastify'
import { buildGateway, parseClients } from './server'
import { memoryStore, postgres, type Store } from './store'
import { Simulator } from './simulator'
import { vault } from './vault'
import { api, type Transport } from '../../packages/hevy/client'
import { type AppId, catalog } from '../../packages/core/catalog'
import { applyEdits } from '../../packages/routines/copy'

const instances: FastifyInstance[] = []
afterEach(async () => {
  for (const server of instances.splice(0)) await server.close()
})

const configured = (slug: AppId) => ({
  clientId: slug,
  origin: 'https://' + slug + '.example',
  clientSecret: 'private-test-value',
})
const apps = Object.fromEntries((Object.keys(catalog) as AppId[]).map((slug) => [slug, configured(slug)]))
const writes = (slug: AppId) => ({ origin: configured(slug).origin, 'x-hevy-action': '1' })
const headers = (slug: AppId) => ({ host: slug + '.example' })
const sid = '__Host-hevy-session'

async function testServer(
  options: {
    allowedUser?: string
    allowedUsername?: string
    store?: Store
    send?: Transport
    key?: Buffer
    fake?: Simulator
    writes?: boolean
  } = {},
) {
  const fake = options.fake ?? new Simulator()
  let now = Date.now()
  const store = options.store ?? memoryStore()
  const app = await buildGateway({
    apps,
    allowedUser: options.allowedUser,
    allowedUsername: options.allowedUsername,
    key: options.key ?? randomBytes(32),
    store,
    now: () => now,
    send: options.send ?? fake.fetch,
    redPenWrites: options.writes ?? true,
  })
  instances.push(app)
  const advance = (ms: number) => {
    now += ms
  }
  const begin = async (id: AppId = 'gym-court') => {
    const response = await app.inject({ url: '/api/' + id + '/connect', headers: headers(id) })
    expect(response.statusCode).toBe(302)
    const url = new URL(response.headers.location!)
    expect(url.origin).toBe('https://hevy.com')
    expect(url.searchParams.get('client_id')).toBe(id)
    expect(url.searchParams.get('redirect_uri')).toBe('https://' + id + '.example/api/' + id + '/callback')
    expect(url.href).not.toContain(configured(id).clientSecret)
    const nonce = response.cookies[0]
    expect(nonce).toMatchObject({ secure: true, httpOnly: true, sameSite: 'Lax', path: '/' })
    const state = url.searchParams.get('state')
    return {
      state,
      cookies: { [nonce.name]: nonce.value },
      url: '/api/' + id + '/callback?state=' + state,
      headers: headers(id),
    }
  }
  const connect = async (id: AppId = 'gym-court', user = 'test-lifter') => {
    const pending = await begin(id)
    const response = await app.inject({
      url: pending.url + '&code=' + user,
      headers: pending.headers,
      cookies: pending.cookies,
    })
    expect(response.headers.location).toBe('/' + id + '/?auth=connected')
    const cookie = response.cookies.find((c) => c.name === sid)!
    expect(cookie).toMatchObject({ secure: true, httpOnly: true, sameSite: 'Lax', path: '/' })
    expect(cookie.value).not.toContain('access-')
    return { headers: pending.headers, cookies: { [sid]: decodeURIComponent(cookie.value) } }
  }
  return { app, fake, store, advance, begin, connect }
}

describe('OAuth and isolation', () => {
  it('accepts only the configured owner username in all ten clients', async () => {
    const { app, begin, connect } = await testServer({ allowedUsername: 'owner' })
    for (const slug of Object.keys(catalog) as AppId[]) {
      const flow = await begin(slug)
      const wrong = await app.inject({ ...flow, url: flow.url + '&code=other' })
      expect(wrong.headers.location).toBe('/' + slug + '/?auth=failed')
      const good = await connect(slug, 'Owner')
      expect((await app.inject({ ...good, url: '/api/' + slug + '/session' })).json().connected).toBe(true)
    }
  })
  it('refuses a non-owner grant before storing it in the restricted pilot', async () => {
    const { app, begin, connect, store } = await testServer({ allowedUser: 'owner' })
    const save = store.put.bind(store)
    const keys: string[] = []
    store.put = (key, value, deadline) => {
      keys.push(key)
      return save(key, value, deadline)
    }
    const pending = await begin()
    const denied = await app.inject({ ...pending, url: pending.url + '&code=someone-else' })
    expect(denied.headers.location).toBe('/gym-court/?auth=failed')
    expect(denied.cookies.some((c) => c.name === sid)).toBe(false)
    expect(keys.some((k) => k.endsWith(':grant'))).toBe(false)
    const account = await connect('gym-court', 'owner')
    const session = await app.inject({ ...account, url: '/api/gym-court/session' })
    expect(session.json()).toMatchObject({ connected: true, writesEnabled: false })
  })
  it('defaults to a disconnected local sample', async () => {
    const server = await buildGateway()
    instances.push(server)
    const status = await server.inject('/api/gym-court/session')
    expect(status.json()).toEqual({ configured: false, connected: false, writesEnabled: false })
    expect((await server.inject('/api/gym-court/connect')).statusCode).toBe(403)
    expect((await server.inject('/api/gym-court/data')).statusCode).toBe(403)
    expect((await server.inject('/api/unregistered/session')).statusCode).toBe(404)
  })
  it('rejects duplicate client registrations and non-HTTPS origins', () => {
    expect(() => parseClients({ 'gym-court': apps['gym-court'], 'pit-stop': apps['gym-court'] })).toThrow()
    expect(() =>
      parseClients({ 'gym-court': { ...apps['gym-court'], origin: 'http://insecure.example' } }),
    ).toThrow()
    expect(() =>
      parseClients({ 'gym-court': { ...apps['gym-court'], origin: 'https://example.com/path' } }),
    ).toThrow()
    expect(() => parseClients({ other: apps['gym-court'] })).toThrow()
  })
  it('binds callback state to app, browser and expiry, and handles denial', async () => {
    const { begin, app, advance, fake } = await testServer()
    const p = await begin()
    const call = (suffix: string) =>
      app.inject({ headers: p.headers, cookies: p.cookies, url: p.url + suffix })
    expect((await app.inject({ headers: p.headers, url: p.url + '&code=x' })).headers.location).toContain(
      'failed',
    )
    expect(
      (
        await app.inject({
          headers: headers('pit-stop'),
          cookies: p.cookies,
          url: p.url.replace('gym-court', 'pit-stop') + '&code=x',
        })
      ).headers.location,
    ).toContain('failed')
    expect((await call('&error=access_denied')).headers.location).toContain('denied')
    expect((await call('&code=x')).headers.location).toContain('failed')
    const p2 = await begin()
    advance(600001)
    expect((await app.inject({ ...p2, url: p2.url + '&code=x' })).headers.location).toContain('failed')
    expect(fake.issued).toBe(0)
  })
  it('takes each state once even with concurrent callback requests', async () => {
    const { begin, app, fake } = await testServer()
    const p = await begin()
    const options = { url: p.url + '&code=test', headers: p.headers, cookies: p.cookies }
    const results = await Promise.all([app.inject(options), app.inject(options)])
    expect(results.map((r) => r.headers.location).sort()).toEqual([
      '/gym-court/?auth=connected',
      '/gym-court/?auth=failed',
    ])
    expect(fake.issued).toBe(1)
  })
  it('rejects an unknown host, cross-app cookies, CSRF and incorrect app routes', async () => {
    const { connect, app } = await testServer()
    const auth = await connect()
    expect((await app.inject({ url: '/', headers: auth.headers })).headers.location).toBe('/gym-court/')
    expect(
      (await app.inject({ url: '/api/gym-court/session', headers: { host: 'evil.example' } })).statusCode,
    ).toBe(404)
    expect((await app.inject({ ...auth, url: '/api/pit-stop/data' })).statusCode).toBe(404)
    expect(
      (await app.inject({ ...auth, headers: headers('pit-stop'), url: '/api/pit-stop/data' })).statusCode,
    ).toBe(401)
    const action = { method: 'POST' as const, url: '/api/gym-court/disconnect', ...auth }
    expect((await app.inject(action)).statusCode).toBe(403)
    expect(
      (
        await app.inject({
          ...action,
          headers: { ...auth.headers, ...writes('gym-court'), origin: 'https://pit-stop.example' },
        })
      ).statusCode,
    ).toBe(403)
    expect((await app.inject({ ...auth, url: '/api/gym-court/data' })).statusCode).toBe(200)
    expect(
      (await app.inject({ ...action, headers: { ...auth.headers, ...writes('gym-court') } })).statusCode,
    ).toBe(200)
    expect((await app.inject({ ...auth, url: '/api/gym-court/data' })).statusCode).toBe(401)
  })
  it('isolates accounts, invalidates stale browser sessions and encrypts grants against tampering', async () => {
    const { app, connect, advance } = await testServer()
    const first = await connect('gym-court', 'a')
    const second = await connect('gym-court', 'b')
    const third = await connect('gym-court', 'a')
    const session = async (opts: typeof first) =>
      (await app.inject({ ...opts, url: '/api/gym-court/session' })).json().connected
    expect(await session(first)).toBe(false)
    expect(await session(second)).toBe(true)
    expect(await session(third)).toBe(true)
    const box = vault(randomBytes(32))
    const token = box.seal('binding', { secret: 'sensitive' })
    expect(token).not.toContain('sensitive')
    expect(() => box.open('wrong app', token)).toThrow()
    expect(() => box.open('binding', 'AAAA' + token.slice(4))).toThrow()
    advance(24 * 3600 * 1000)
    expect(await session(second)).toBe(false)
  })
  it('serializes two-tab refresh, reconnects after lost rotation and removes revoked grants', async () => {
    const { app, connect, advance, fake } = await testServer()
    const auth = await connect()
    const get = () => app.inject({ ...auth, url: '/api/gym-court/data' })
    advance(3600000)
    const both = await Promise.all([get(), get()])
    expect(both.map((r) => r.statusCode)).toEqual([200, 200])
    expect(fake.refreshed).toBe(1)
    advance(3600000)
    fake.loseRefresh = true
    expect((await get()).statusCode).toBe(401)
    expect((await get()).statusCode).toBe(401)
    expect(fake.refreshed).toBe(2)
    const next = await connect()
    fake.status = 401
    expect((await app.inject({ ...next, url: '/api/gym-court/data' })).statusCode).toBe(401)
    expect((await app.inject({ ...next, url: '/api/gym-court/session' })).json().connected).toBe(false)
  })
})

describe('Bounded Hevy reads', () => {
  it('keeps all ten integrations on the intended read paths and excludes personal metadata', async () => {
    const { app, connect, fake } = await testServer()
    fake.workouts[0].exercises[0].notes = 'sensitive notes'
    for (const id of Object.keys(catalog) as AppId[]) {
      const auth = await connect(id)
      const status = await app.inject({ ...auth, url: '/api/' + id + '/session' })
      expect(status.json()).toEqual({ configured: true, connected: true, writesEnabled: id === 'red-pen' })
      const result = await app.inject({ ...auth, url: '/api/' + id + '/data' })
      const scopes: readonly string[] = catalog[id].scopes
      const expected = [
        ...(scopes.some((s) => s.endsWith('routine')) ? ['/v1/routines'] : []),
        ...(scopes.includes('read-workout') ? ['/v1/workouts', '/v1/workouts'] : []),
      ]
      expect(fake.routes.splice(0)).toEqual(expected)
      expect(result.statusCode).toBe(200)
      expect(result.json().partial).toBe(false)
      expect(result.headers['cache-control']).toContain('no-store')
      expect(result.body).not.toContain('sensitive notes')
      if (id !== 'red-pen')
        expect((await app.inject({ method: 'POST', url: '/api/' + id + '/copy', ...auth })).statusCode).toBe(
          404,
        )
    }
  })
  it('preserves empty data, skips malformed records, detects duplicate pages and caps long histories', async () => {
    const { app, connect, fake } = await testServer()
    const auth = await connect()
    const get = async () => (await app.inject({ ...auth, url: '/api/gym-court/data' })).json()
    const initial = fake.workouts
    fake.workouts = []
    expect(await get()).toEqual({ workouts: [], routines: [], partial: false })
    fake.workouts = [initial[0], initial[0], { ...initial[1], end_time: 'no date' }]
    expect(await get()).toMatchObject({ workouts: [initial[0]], partial: true })
    fake.workouts = Array.from({ length: 405 }, (_, i) => ({ ...initial[0], id: 'w' + i }))
    const history = await get()
    expect(history.workouts).toHaveLength(30)
    expect(history.partial).toBe(true)
  })
  it('suppresses upstream diagnostics and keeps a valid grant when limited or unavailable', async () => {
    const { app, connect, fake } = await testServer()
    const auth = await connect()
    for (const status of [429, 503, 403, 200]) {
      fake.status = status
      const result = await app.inject({ ...auth, url: '/api/gym-court/data' })
      expect(result.statusCode).toBe(status === 503 ? 502 : status)
      expect(result.body).not.toContain('private upstream detail')
    }
  })
  it('rejects unusable pages without forging an empty history', async () => {
    for (const bad of [
      { page: 2, page_count: 1, workouts: [] },
      { page: 1, page_count: 2, workouts: [] },
      { page: 1, page_count: 1, workouts: null },
    ]) {
      const client = api(
        'gym-court',
        async () => Response.json(bad),
        'token',
        async () => {},
      )
      await expect(client.load()).rejects.toMatchObject({ status: 502 })
      await expect(client.create({})).rejects.toMatchObject({ status: 403 })
    }
  })
  it('shares a fixed-window budget across app hosts', async () => {
    const { app, connect, store, advance } = await testServer()
    const a = await connect(),
      b = await connect('pit-stop')
    await store.put('rate:all', '800', Date.now() + 300_000)
    expect((await app.inject({ ...a, url: '/api/gym-court/data' })).statusCode).toBe(429)
    expect((await app.inject({ ...b, url: '/api/pit-stop/data' })).statusCode).toBe(429)
    advance(301000)
    expect((await app.inject({ ...a, url: '/api/gym-court/data' })).statusCode).toBe(200)
  })
})

async function writer(options: Parameters<typeof testServer>[0] = {}) {
  const info = await testServer(options)
  const auth = await info.connect('red-pen')
  const request = {
    ...auth,
    headers: { ...auth.headers, ...writes('red-pen') },
    url: '/api/red-pen/copy',
    method: 'POST' as const,
  }
  const payload = {
    confirmed: true,
    source: structuredClone(info.fake.routines[0]),
    increment: 2.5,
    edits: [{ index: 0, kind: 'sets' as const, amount: -1 }],
  }
  const send = (patch: object = {}) => info.app.inject({ ...request, payload: { ...payload, ...patch } })
  const check = (patch: object = {}) =>
    info.app.inject({
      ...request,
      url: '/api/red-pen/check-copy',
      payload: { plan: { ...payload, ...patch } },
    })
  return { ...info, request, payload, send, check }
}
describe('Red Pen authorization and copy receipts', () => {
  it('requires the deployment switch, session, same origin and explicit validated confirmation', async () => {
    const locked = await writer({ writes: false })
    expect((await locked.send()).statusCode).toBe(403)
    const { send, app, request, payload, fake } = await writer()
    expect((await app.inject({ ...request, payload, cookies: {} })).statusCode).toBe(401)
    expect((await app.inject({ ...request, payload, headers: headers('red-pen') })).statusCode).toBe(403)
    for (const change of [
      { confirmed: false },
      { dangerous: true },
      { edits: [] },
      { edits: [{ kind: 'sets', index: 0, amount: -3 }] },
    ])
      expect((await send(change)).statusCode).toBe(400)
    expect(fake.created).toBe(0)
  })
  it('preserves a stale source and refuses an uncheckable copy', async () => {
    const { send, fake, check } = await writer()
    fake.routines[0].updated_at = '2026-12-24T00:00:00Z'
    expect((await send()).statusCode).toBe(409)
    expect((await check()).statusCode).toBe(409)
    delete fake.routines[0].updated_at
    fake.routines[0].exercises[0].sets[0].rpe = 5
    expect((await send()).statusCode).toBe(409)
    expect(fake.created).toBe(0)
  })
  it('creates exactly one verified copy even after concurrent approvals and keeps warm-ups and originals', async () => {
    const { send, fake, payload } = await writer()
    const results = await Promise.all([send(), send()])
    for (const result of results) expect(result.json()).toEqual({ id: 'new-1', title: 'Upper · Red Pen' })
    expect(fake.created).toBe(1)
    expect(fake.routines[0]).toEqual(payload.source)
    const sets = fake.routines[1].exercises[0].sets
    expect(sets).toHaveLength(2)
    expect(sets[0]).toMatchObject({ type: 'warmup', weight_kg: 20, reps: 10 })
  })
  it('stops on a name collision or quota response and never overwrites', async () => {
    const { send, fake, check } = await writer()
    fake.routines.push({ ...fake.routines[0], id: 'sibling', title: 'Upper · Red Pen' })
    expect((await send()).statusCode).toBe(409)
    expect(fake.created).toBe(0)
    fake.routines.pop()
    fake.post = 'quota'
    expect((await send()).statusCode).toBe(403)
    expect((await check()).statusCode).toBe(409)
    expect(fake.created).toBe(1)
    expect(fake.routines).toHaveLength(1)
  })
  it('never accepts a pre-existing exact match without this account and approval receipt', async () => {
    const { send, check, fake, payload } = await writer()
    fake.routines.push({
      ...payload.source,
      id: 'existing',
      title: 'Upper · Red Pen',
      exercises: payload.source.exercises.map((e) => applyEdits(e, payload.edits, payload.increment)),
    })
    expect((await send()).statusCode).toBe(409)
    fake.routes = []
    expect((await check()).statusCode).toBe(409)
    expect(fake.routes).toEqual([])
    expect(fake.created).toBe(0)
  })
  it('separates check and create payloads and rejects unbound checks without ever creating', async () => {
    const { app, check, request, payload, fake } = await writer()
    const lookup = { ...request, url: '/api/red-pen/check-copy' }
    expect((await app.inject({ ...lookup, payload })).statusCode).toBe(400)
    expect((await app.inject({ ...request, payload: { plan: payload } })).statusCode).toBe(400)
    expect((await app.inject({ ...lookup, payload: { plan: payload }, cookies: {} })).statusCode).toBe(401)
    expect(
      (await app.inject({ ...lookup, payload: { plan: payload }, headers: headers('red-pen') })).statusCode,
    ).toBe(403)
    expect((await check()).statusCode).toBe(409)
    expect(fake.routes).toEqual([])
    expect(fake.created).toBe(0)
  })
  it('binds a lost response to the exact plan and account even if a different approval would look identical', async () => {
    const { app, send, check, connect, request, payload, fake } = await writer()
    fake.post = 'lost'
    expect((await send()).statusCode).toBe(202)
    const different = await connect('red-pen', 'other')
    const foreign = await app.inject({
      ...request,
      url: '/api/red-pen/check-copy',
      cookies: different.cookies,
      payload: { plan: payload },
    })
    expect(foreign.statusCode).toBe(409)
    expect((await check({ increment: 1 })).statusCode).toBe(409)
    expect(
      (await check({ source: { ...payload.source, updated_at: '2026-12-24T00:00:00Z' } })).statusCode,
    ).toBe(409)
    expect((await send({ increment: 1 })).statusCode).toBe(409)
    fake.routines[0].updated_at = '2026-12-25T00:00:00Z'
    expect((await check()).json()).toEqual({ id: 'new-1', title: 'Upper · Red Pen' })
    fake.routines[1].id = 'substitute'
    expect((await check()).statusCode).toBe(202)
    expect(fake.created).toBe(1)
  })
  it('preserves the acknowledged ID through a failed readback and rejects partial or duplicate matches', async () => {
    const { send, check, fake } = await writer()
    fake.post = 'mismatch'
    expect((await send()).statusCode).toBe(202)
    const saved = fake.routines[1]
    saved.exercises[0].sets[0].reps = 10
    saved.id = 'unrelated'
    expect((await check()).statusCode).toBe(202)
    saved.id = 'new-1'
    fake.routines.push({ ...saved, id: 'duplicate' })
    expect((await check()).statusCode).toBe(202)
    fake.routines[2].title = ''
    expect((await check()).statusCode).toBe(202)
    fake.routines.pop()
    expect((await check()).statusCode).toBe(200)
    expect(fake.created).toBe(1)
  })
  it.each(['unknown', 'mismatch', 'lost'] as const)(
    'reconciles %s by reading only, never guessing success',
    async (post) => {
      const { send, fake, check } = await writer()
      fake.post = post
      const first = await send()
      expect(first.statusCode).toBe(202)
      expect(first.json()).toEqual({ outcome: 'uncertain' })
      fake.routes = []
      expect((await check()).statusCode).toBe(post === 'lost' ? 200 : 202)
      expect(fake.routes).toEqual(['/v1/routines'])
      const retry = await send()
      expect(retry.statusCode).toBe(post === 'lost' ? 200 : 202)
      expect(fake.created).toBe(1)
    },
  )
})

const database = process.env.TEST_DATABASE_URL
it.skipIf(!database)(
  'coordinates refresh and durable receipts across PostgreSQL gateways, purges grants on disconnect',
  async () => {
    const schema = 'test_hevy_' + randomBytes(8).toString('hex')
    const pool = new Pool({ connectionString: database })
    await pool.query('CREATE SCHEMA ' + schema)
    try {
      const url = new URL(database!)
      url.searchParams.set('options', '-c search_path=' + schema)
      const key = randomBytes(32)
      const one = await writer({ store: await postgres(url.href), key })
      const two = await testServer({ store: await postgres(url.href), key, fake: one.fake })
      const options = { ...one.request, payload: one.payload }
      one.advance(3600000)
      two.advance(3600000)
      const results = await Promise.all([one.send(), two.app.inject(options)])
      expect(results.map((r) => r.statusCode)).toEqual([200, 200])
      expect(one.fake.refreshed).toBe(1)
      expect(one.fake.created).toBe(1)
      const records = await pool.query('SELECT * FROM ' + schema + '.hevy_records')
      expect(records.rows.some((r) => r.key.endsWith(':grant'))).toBe(true)
      expect(records.rows.some((r) => r.key.includes(':copy:'))).toBe(true)
      expect(JSON.stringify(records.rows)).not.toMatch(/refresh-|access-|test-lifter|Cable Row|Upper|new-1/)
      const removed = await two.app.inject({ ...one.request, url: '/api/red-pen/disconnect' })
      expect(removed.statusCode).toBe(200)
      expect((await one.send()).statusCode).toBe(401)
      const after = await pool.query('SELECT * FROM ' + schema + '.hevy_records')
      expect(after.rows.every((r) => r.key.startsWith('rate:'))).toBe(true)
    } finally {
      await pool.query('DROP SCHEMA ' + schema + ' CASCADE')
      await pool.end()
    }
  },
  15000,
)
