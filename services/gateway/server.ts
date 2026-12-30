import { resolve } from 'node:path'
import { randomBytes } from 'node:crypto'
import Fastify, { type FastifyReply, type FastifyRequest } from 'fastify'
import cookie from '@fastify/cookie'
import helmet from '@fastify/helmet'
import { z } from 'zod'
import { type AppId, catalog } from '../../packages/core/catalog'
import { authorizeUrl, GatewayError, type OAuthClient, type Transport } from '../../packages/hevy/client'
import { checkCopy, copyRoutine } from './copy'
import { sessionService, loginSeconds, sessionSeconds } from './sessions'
import { memoryStore, type Store } from './store'
import { vault } from './vault'

const clientSchema = z.strictObject({
  origin: z.url({ protocol: /^https$/ }).refine((s) => new URL(s).origin === s),
  clientId: z.string().min(1),
  clientSecret: z.string().min(1),
})
type Clients = Partial<Record<AppId, OAuthClient>>

export function parseClients(raw: unknown): Clients {
  const parsed = z.record(z.string(), clientSchema).parse(raw)
  const ids = Object.keys(parsed)
  if (
    ids.some((id) => !Object.hasOwn(catalog, id)) ||
    new Set(ids.map((id) => parsed[id].origin)).size !== ids.length ||
    new Set(ids.map((id) => parsed[id].clientId)).size !== ids.length
  )
    throw new Error('Provide distinct approved OAuth clients and origins for known app IDs.')
  return parsed
}

interface Options {
  apps?: Clients
  allowedUser?: string
  allowedUsername?: string
  apiOnly?: boolean
  store?: Store
  key?: Buffer
  redPenWrites?: boolean
  dist?: string
  now?: () => number
  send?: Transport
}
const options = { httpOnly: true, secure: true, path: '/', sameSite: 'lax' } as const
const oauthCookie = '__Host-hevy-flow'
const sessionCookie = '__Host-hevy-session'
const noAccess = () => new GatewayError(403, 'Action unavailable.')
const notFound = () => new GatewayError(404, 'Page not found.')

export async function buildGateway(config: Options = {}) {
  const clients = parseClients(config.apps ?? {})
  const live = Object.keys(clients).length > 0
  if (live && (!config.key || !config.store))
    throw new Error('Connected mode needs a secret key and session storage.')
  const store = config.store ?? memoryStore()
  const now = config.now ?? Date.now
  const security = vault(config.key ?? randomBytes(32))
  const deps = {
    store,
    now,
    allowedUser: config.allowedUser,
    allowedUsername: config.allowedUsername,
    vault: security,
    send: config.send ?? fetch,
  }
  const dist = resolve(config.dist ?? 'dist')
  const server = Fastify({ logger: false, bodyLimit: 256 * 1024 })
  await server.register(cookie)
  await server.register(helmet, {
    referrerPolicy: { policy: 'no-referrer' },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        connectSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        fontSrc: ["'self'", 'data:'],
        workerSrc: ["'self'", 'blob:'],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"],
        baseUri: ["'none'"],
        upgradeInsecureRequests: live ? [] : null,
      },
    },
  })
  if (!config.apiOnly) {
    // The Vercel CDN serves assets. Its Node runtime cannot load the static plugin's ESM dependency via require().
    const { default: staticFiles } = await import('@fastify/static')
    await server.register(staticFiles, { serve: false, root: dist })
  }
  // Never serialize an upstream body, exception detail, OAuth query or Zod input.
  server.setErrorHandler((error, _request, reply) => {
    if (error instanceof GatewayError) return reply.code(error.status).send({ error: error.message })
    if (
      error instanceof Error &&
      'statusCode' in error &&
      typeof error.statusCode === 'number' &&
      error.statusCode >= 400 &&
      error.statusCode < 500
    )
      return reply.code(error.statusCode).send({ error: 'Invalid request.' })
    return reply.code(503).send({ error: 'Service unavailable. Please try again later.' })
  })
  server.setNotFoundHandler((_request, reply) => reply.code(404).send({ error: 'Page not found.' }))
  server.get('/health', async () => ({ ok: true }))

  const ids = Object.keys(catalog) as AppId[]
  server.get('/', async (request, reply) => {
    const slug = live ? ids.find((id) => clients[id]?.origin === 'https://' + request.host) : 'gym-court'
    if (!slug) throw notFound()
    return reply.redirect('/' + slug + '/')
  })
  for (const slug of ids) {
    const client = clients[slug]
    if (live && !client) continue
    const url = '/' + slug + '/'
    const base = '/api/' + slug + '/'
    const service = client ? sessionService(deps, slug, client) : undefined
    const writesEnabled = !!service && slug === 'red-pen' && config.redPenWrites === true
    const guard = async (request: FastifyRequest, reply: FastifyReply) => {
      reply.header('Cache-Control', 'private, no-store')
      if (client && client.origin !== 'https://' + request.host) throw notFound()
      if (
        request.method === 'POST' &&
        (!client || request.headers.origin !== client.origin || request.headers['x-hevy-action'] !== '1')
      )
        throw noAccess()
    }
    const guarded = { onRequest: guard }
    if (!config.apiOnly) {
      server.get(url.slice(0, -1), guarded, async (_request, reply) => reply.redirect(url))
      for (const route of ['', 'index.html', 'privacy', 'terms', 'support', 'judge']) {
        server.get(url + route, guarded, async (_request, reply) =>
          reply.sendFile(slug + '/index.html', { cacheControl: false }),
        )
      }
      server.get(url + 'icon.png', guarded, async (_request, reply) =>
        reply.sendFile(slug + '/icon.png', { cacheControl: false }),
      )
      server.get<{ Params: { '*': string } }>(url + 'assets/*', guarded, async (request, reply) => {
        const path = request.params['*']
        if (!/^[a-zA-Z0-9_.-]+$/.test(path) || path.startsWith('.')) throw notFound()
        return reply.sendFile(slug + '/assets/' + path, { cacheControl: false })
      })
    }
    server.get(base + 'session', guarded, async (request) => ({
      configured: !!service,
      connected: (await service?.connected(request.cookies[sessionCookie])) ?? false,
      writesEnabled,
    }))
    server.get(base + 'connect', guarded, async (request, reply) => {
      if (!client || !service) throw noAccess()
      if (await service.connected(request.cookies[sessionCookie]))
        return reply.redirect(url + '?auth=connected')
      const { state, nonce } = await service.begin()
      reply.setCookie(oauthCookie, nonce, { ...options, maxAge: loginSeconds })
      return reply.redirect(authorizeUrl(slug, client, state))
    })
    server.get(base + 'callback', guarded, async (request, reply) => {
      const nonce = request.cookies[oauthCookie]
      const query = z
        .object({
          state: z.string().length(43),
          code: z.string().min(1).max(4096).optional(),
          error: z.string().optional(),
        })
        .safeParse(request.query)
      if (!nonce || !service || !query.success) return reply.redirect(url + '?auth=failed')
      try {
        const { state, code, error } = query.data
        const session = await service.callback(state, nonce, error === undefined ? code : undefined)
        reply.clearCookie(oauthCookie, options)
        if (!session)
          return reply.redirect(url + (error === 'access_denied' ? '?auth=denied' : '?auth=failed'))
        reply.setCookie(sessionCookie, session, { ...options, maxAge: sessionSeconds })
        return reply.redirect(url + '?auth=connected')
      } catch {
        return reply.redirect(url + '?auth=failed')
      }
    })
    server.get(base + 'data', guarded, async (request) => {
      if (!service) throw noAccess()
      return service.run(request.cookies[sessionCookie], (api) => api.load())
    })
    server.post(base + 'disconnect', guarded, async (request, reply) => {
      if (!service) throw noAccess()
      await service.disconnect(request.cookies[sessionCookie])
      reply.clearCookie(sessionCookie, options).clearCookie(oauthCookie, options)
      return { connected: false }
    })
    if (slug === 'red-pen') {
      server.post(base + 'copy', guarded, async (request, reply) => {
        if (!service || !writesEnabled) throw noAccess()
        const result = await service.run(request.cookies[sessionCookie], (api, rows, owner, deadline) =>
          copyRoutine(request.body, api, rows, security, owner, deadline, now),
        )
        return reply.code('outcome' in result ? 202 : 200).send(result)
      })
      server.post(base + 'check-copy', guarded, async (request, reply) => {
        if (!service) throw noAccess()
        const result = await service.run(request.cookies[sessionCookie], (api, rows, owner, deadline) =>
          checkCopy(request.body, api, rows, security, owner, deadline, now),
        )
        return reply.code('outcome' in result ? 202 : 200).send(result)
      })
    }
  }
  await store.sweep(now())
  const cleanup = setInterval(
    () => store.sweep(now()).catch(() => console.error('Gateway expiration sweep failed')),
    60_000,
  )
  cleanup.unref()
  server.addHook('onClose', async () => {
    clearInterval(cleanup)
    await store.close()
  })
  return server
}
