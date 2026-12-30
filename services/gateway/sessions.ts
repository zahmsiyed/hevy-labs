import { z } from 'zod'
import type { AppId } from '../../packages/core/catalog'
import {
  api,
  type Api,
  disconnected,
  exchange,
  GatewayError,
  limited,
  type OAuthClient,
  type Transport,
} from '../../packages/hevy/client'
import type { Records, Store } from './store'
import { randomHandle, type Vault } from './vault'

export const loginSeconds = 10 * 60
export const sessionSeconds = 24 * 3600

const credential = z.object({
  sid: z.string(),
  deadline: z.number(),
  access: z.string(),
  refresh: z.string(),
  renewAt: z.number(),
})
const browser = z.object({ subject: z.string().regex(/^[\w-]{43}$/), nonce: z.string() })

interface Config {
  store: Store
  vault: Vault
  send: Transport
  allowedUser?: string
  allowedUsername?: string
  now: () => number
}

const windowMs = 300_000
async function consume(records: Records, now: number, key: string, max: number) {
  if ((await records.hit(key, now, windowMs)) > max) throw limited()
}

export function sessionService(
  { store, vault, send, now, allowedUser, allowedUsername }: Config,
  slug: AppId,
  client: OAuthClient,
) {
  const binding = slug + ':' + vault.id(client.origin, client.clientId)
  const stateKey = (state: string, nonce: string) => 'oauth:' + vault.id(binding, state, nonce)
  const ownerKey = (subject: string) => binding + ':' + subject + ':'
  function ownerOf(cookie?: string) {
    if (!cookie) return
    try {
      const { subject } = browser.parse(vault.open(binding, cookie))
      if (allowedUser !== undefined && subject !== vault.id(binding, allowedUser)) return
      return ownerKey(subject)
    } catch {
      return
    }
  }
  async function read(rows: Records, owner: string, cookie: string) {
    const key = owner + 'grant'
    const value = await rows.read(key, now())
    if (!value) return
    const grant = credential.parse(vault.open(key, value))
    if (grant.sid === vault.id(cookie) && grant.deadline > now()) return grant
  }
  return {
    async begin() {
      await consume(store, now(), 'rate:login:' + slug, 500)
      const nonce = randomHandle(),
        state = randomHandle()
      await store.put(stateKey(state, nonce), '1', now() + loginSeconds * 1000)
      return { nonce, state }
    },
    async callback(state: string, nonce: string, code?: string) {
      if (!(await store.take(stateKey(state, nonce), now()))) throw disconnected()
      if (!code) return
      await consume(store, now(), 'rate:all', 800)
      const started = now()
      const data = await exchange(send, client, { code })
      if (allowedUser !== undefined && data.user_id !== allowedUser) throw disconnected()
      if (allowedUsername !== undefined && data.username?.toLowerCase() !== allowedUsername.toLowerCase())
        throw disconnected()
      const subject = vault.id(binding, data.user_id!)
      const cookie = vault.seal(binding, { subject, nonce: randomHandle() })
      const owner = ownerKey(subject)
      await store.locked(owner, async (rows) => {
        const key = owner + 'grant'
        const grant = {
          sid: vault.id(cookie),
          deadline: started + sessionSeconds * 1000,
          access: data.access_token,
          refresh: data.refresh_token,
          renewAt: started + data.expires_in * 1000,
        }
        await rows.put(key, vault.seal(key, grant), grant.deadline)
      })
      return cookie
    },
    async connected(cookie?: string) {
      const owner = ownerOf(cookie)
      return !!(owner && cookie && (await read(store, owner, cookie)))
    },
    async disconnect(cookie?: string) {
      const owner = ownerOf(cookie)
      if (!owner || !cookie) return
      await store.locked(owner, async (rows) => {
        if (await read(rows, owner, cookie)) await rows.erase(owner)
      })
    },
    async run<T>(
      cookie: string | undefined,
      work: (client: Api, rows: Records, owner: string, deadline: number) => Promise<T>,
    ) {
      const owner = ownerOf(cookie)
      if (!owner || !cookie) throw disconnected()
      return store.locked(owner, async (rows) => {
        const key = owner + 'grant'
        const grant = await read(rows, owner, cookie)
        if (!grant) throw disconnected()
        const budget = async (write: boolean) => {
          if (now() >= grant.deadline) throw disconnected()
          await consume(rows, now(), owner + 'rate', 180)
          if (write) await consume(rows, now(), owner + 'creates', 35)
          await consume(rows, now(), 'rate:all', 800)
        }
        if (grant.renewAt <= now() + 60000) {
          await budget(false)
          // Remove the old single-use grant durably before calling Hevy. On
          // timeout or crash, reconnect instead of replaying a refresh token.
          await rows.erase(key)
          try {
            const started = now()
            const data = await exchange(send, client, { refresh_token: grant.refresh })
            if (data.user_id && owner !== ownerKey(vault.id(binding, data.user_id))) throw disconnected()
            grant.access = data.access_token
            grant.refresh = data.refresh_token
            grant.renewAt = started + data.expires_in * 1000
            await rows.put(key, vault.seal(key, grant), grant.deadline)
          } catch {
            await rows.erase(owner)
            throw disconnected()
          }
        }
        try {
          return await work(api(slug, send, grant.access, budget), rows, owner, grant.deadline)
        } catch (error) {
          if (error instanceof GatewayError && error.status === 401) await rows.erase(owner)
          throw error
        }
      })
    },
  }
}
