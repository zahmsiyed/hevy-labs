import { z } from 'zod'
import type { AppId } from '../core/catalog'
import { catalog } from '../core/catalog'
import type { Routine, Workout } from '../core/types'
import { sourceSchema } from '../routines/copy'

export class GatewayError extends Error {
  constructor(
    public status: number,
    safeMessage: string,
  ) {
    super(safeMessage)
  }
}
export const unavailable = () =>
  new GatewayError(502, 'Hevy did not return a usable response. Please try again later.')
export const disconnected = () => new GatewayError(401, 'Connect your Hevy account again.')
export const limited = () =>
  new GatewayError(429, 'Request limit reached. Wait up to five minutes and try again.')
export type Transport = (url: string, options: RequestInit) => Promise<Response>

export const idSchema = z.string().regex(/^[A-Za-z0-9_-]{1,128}$/)
const index = z.number().int().nonnegative()
const load = z.number().nullable()
const setSchema = z.object({
  index,
  type: z.enum(['warmup', 'normal', 'failure', 'dropset']),
  weight_kg: load,
  reps: index.nullable(),
  rep_range: z.object({ start: index.nullable(), end: index.nullable() }).nullish(),
  duration_seconds: index.nullish(),
  distance_meters: z.number().nonnegative().nullish(),
  custom_metric: z.number().nullish(),
  rpe: z.number().nullish(),
})
function ordered<T extends { index: number }>(rows: T[]) {
  return rows.every((item, i) => item.index === i)
}
const exercises = z
  .array(
    z.object({
      index,
      title: z.string().trim().min(1),
      exercise_template_id: idSchema,
      superset_id: index.nullable(),
      rest_seconds: index.nullish(),
      sets: z.array(setSchema).refine(ordered),
    }),
  )
  .refine(ordered)
const base = z.object({ id: idSchema, title: z.string(), exercises })
const timestamp = z.iso.datetime({ offset: true })
const workout = base.extend({ start_time: timestamp, end_time: timestamp })
const pageInfo = z.object({
  page: index.positive(),
  page_count: index,
  workouts: z.array(z.unknown()).max(10).optional(),
  routines: z.array(z.unknown()).max(10).optional(),
})

/** Hevy issues the whole client scope set. The portal determines grant permissions. */
export interface OAuthClient {
  origin: string
  clientId: string
  clientSecret: string
}
const tokens = z.object({
  access_token: z.string().min(1),
  refresh_token: z.string().min(1),
  expires_in: z.number().int().positive().max(86400),
  token_type: z
    .string()
    .regex(/^bearer$/i)
    .optional(),
  user_id: idSchema.optional(),
  username: z.string().nullish(),
})
export const authorizeUrl = (slug: AppId, client: OAuthClient, state: string) => {
  const params = new URLSearchParams({
    client_id: client.clientId,
    redirect_uri: client.origin + '/api/' + slug + '/callback',
    state,
  })
  return 'https://hevy.com/oauth/authorize?' + params
}

async function request(send: Transport, url: string, options: RequestInit) {
  try {
    const response = await send(url, { ...options, signal: AbortSignal.timeout(8000), redirect: 'error' })
    if (response.status === 429) throw limited()
    if (!response.ok) {
      if (response.status === 401) throw disconnected()
      if (response.status === 403)
        throw new GatewayError(403, 'This action is unavailable. Check Hevy permissions and routine limits.')
      if (response.status === 400)
        throw new GatewayError(400, 'Hevy rejected this request. Check the selected data.')
      if (response.status === 404)
        throw new GatewayError(404, 'The requested Hevy item is no longer available.')
      throw unavailable()
    }
    return (await response.json()) as unknown
  } catch (error) {
    if (error instanceof GatewayError) throw error
    throw unavailable()
  }
}

export async function exchange(
  send: Transport,
  client: OAuthClient,
  grant: { code: string } | { refresh_token: string },
) {
  const params = new URLSearchParams({
    client_id: client.clientId,
    client_secret: client.clientSecret,
    grant_type: 'code' in grant ? 'authorization_code' : 'refresh_token',
    ...grant,
  })
  const parsed = tokens.safeParse(
    await request(send, 'https://hevy.com/api/token', { method: 'POST', body: params }),
  )
  if (!parsed.success || ('code' in grant && !parsed.data.user_id)) throw unavailable()
  return parsed.data
}

/** Endpoint allowlist stays here. There is intentionally no user-selectable URL. */
export function api(slug: AppId, send: Transport, access: string, budget: (write: boolean) => Promise<void>) {
  const scopes: readonly string[] = catalog[slug].scopes
  const writer = slug === 'red-pen' && scopes.includes('modify-routine')
  const workouts = scopes.includes('read-workout')
  const routines = writer || scopes.includes('read-routine')
  const started = Date.now()
  async function call(path: string, body?: unknown) {
    if (Date.now() - started > 30000) throw unavailable()
    await budget(body !== undefined)
    const headers = { Authorization: 'Bearer ' + access, Accept: 'application/json' }
    return request(
      send,
      'https://api.hevyapp.com/v1/' + path,
      body === undefined
        ? { headers }
        : {
            method: 'POST',
            headers: { ...headers, 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
          },
    )
  }

  // Skip an entire invalid source, never a single exercise (its order has meaning).
  async function pages<T extends { id: string }>(
    resource: 'workouts' | 'routines',
    schema: z.ZodType<T>,
    maxPages: number,
  ) {
    const records = new Map<string, T>()
    let partial = false
    let total: number | undefined
    for (let page = 1; page <= maxPages; page++) {
      const parsed = pageInfo.safeParse(await call(resource + '?page=' + page + '&pageSize=10'))
      if (!parsed.success || parsed.data.page !== page) throw unavailable()
      const raw = parsed.data[resource]
      if (
        !raw ||
        (!raw.length && page < parsed.data.page_count) ||
        (raw.length && parsed.data.page_count < page)
      )
        throw unavailable()
      if (total !== undefined && total !== parsed.data.page_count) partial = true
      total = parsed.data.page_count
      for (const record of raw) {
        const result = schema.safeParse(record)
        if (!result.success || records.has(result.data.id)) {
          partial = true
          continue
        }
        records.set(result.data.id, result.data)
      }
      if (page >= total) break
      if (page === maxPages || Date.now() - started > 18000) {
        partial = true
        break
      }
    }
    return { values: [...records.values()], partial }
  }
  const readRoutines = () => {
    if (!routines) throw new GatewayError(403, 'Routine access is unavailable.')
    return pages<Routine>('routines', writer ? sourceSchema : base, 20)
  }
  function checkWriter() {
    if (!writer) throw new GatewayError(403, 'This app is read-only.')
  }
  return {
    async load() {
      const plans = routines ? await readRoutines() : { values: [], partial: false }
      const sessions = workouts
        ? await pages<Workout>('workouts', workout, slug === 'gym-court' ? 3 : 40)
        : { values: [], partial: false }
      return { routines: plans.values, workouts: sessions.values, partial: plans.partial || sessions.partial }
    },
    readRoutines,
    async source(id: string) {
      checkWriter()
      if (!idSchema.safeParse(id).success) throw new GatewayError(400, 'Invalid routine identifier.')
      const data = z.object({ routine: sourceSchema }).safeParse(await call('routines/' + id))
      if (!data.success || data.data.routine.id !== id)
        throw new GatewayError(409, 'Routine data could not be verified.')
      return data.data.routine
    },
    async create(body: unknown) {
      checkWriter()
      const result = z.object({ routine: z.object({ id: idSchema }) }).safeParse(await call('routines', body))
      if (!result.success) throw unavailable()
      return result.data.routine.id
    },
  }
}
export type Api = ReturnType<typeof api>
