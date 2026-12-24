import { isDeepStrictEqual } from 'node:util'
import { z } from 'zod'
import { type Api, GatewayError } from '../../packages/hevy/client'
import { copyRequest, makeCopy, sameRoutine } from '../../packages/routines/copy'
import type { Records } from './store'
import type { Vault } from './vault'

const conflict = (message: string) => new GatewayError(409, message)
const uncertain = { outcome: 'uncertain' } as const
// A recheck cannot pass the create endpoint's strict request schema, even if
// the browser mistakenly sends it to that URL.
const checkRequest = z.strictObject({ plan: copyRequest })
const receiptSchema = z.strictObject({
  digest: z.string(),
  candidate: z.string().optional(),
  saved: z.string().optional(),
})
type Receipt = z.infer<typeof receiptSchema>

async function prepare(
  plan: z.output<typeof copyRequest>,
  records: Records,
  vault: Vault,
  owner: string,
  now: () => number,
) {
  const { source, edits, increment } = plan
  let post: ReturnType<typeof makeCopy>
  try {
    post = makeCopy(source, edits, increment)
  } catch {
    throw new GatewayError(400, 'This edit is unsupported. Review the selected sets and rounding.')
  }
  const key = owner + ':copy:' + vault.id(source.id)
  // Bind the source snapshot and approval as well as the resulting payload.
  const digest = vault.id(JSON.stringify(plan), JSON.stringify(post))
  const prior = await records.read(key, now())
  const receipt = prior ? receiptSchema.parse(JSON.parse(prior)) : null
  return { source, post, key, digest, receipt }
}

/** A check has no capability to create a Hevy routine. Only a recorded
 * attempt from this account and this exact approval can be reconciled. */
async function reconcile(
  attempt: Awaited<ReturnType<typeof prepare>>,
  client: Pick<Api, 'readRoutines'>,
  records: Records,
  vault: Vault,
  deadline: number,
) {
  const { key, source, post, digest, receipt } = attempt
  if (!receipt || receipt.digest !== digest)
    throw conflict('No matching copy attempt. Check your routines in Hevy.')
  const all = await client.readRoutines()
  if (all.partial) return uncertain
  const matches = all.values.filter((plan) => plan.title === post.routine.title)
  const expectedId = receipt.saved ?? receipt.candidate
  if (
    matches.length !== 1 ||
    matches[0].id === source.id ||
    (expectedId && vault.id(matches[0].id) !== expectedId) ||
    !sameRoutine(post.routine, matches[0])
  )
    return uncertain
  const { id, title } = matches[0]
  if (!receipt.saved) await records.put(key, JSON.stringify({ digest, saved: vault.id(id) }), deadline)
  return { id, title }
}

export async function checkCopy(
  body: unknown,
  client: Pick<Api, 'readRoutines'>,
  records: Records,
  vault: Vault,
  owner: string,
  deadline: number,
  now: () => number,
) {
  const parsed = checkRequest.safeParse(body)
  if (!parsed.success) throw new GatewayError(400, 'A check requires the previously approved plan.')
  const attempt = await prepare(parsed.data.plan, records, vault, owner, now)
  return reconcile(attempt, client, records, vault, deadline)
}

/** The caller holds a cross-process lock for the app and account. Only the
 * validated, server-generated payload ever leaves this process. */
export async function copyRoutine(
  body: unknown,
  client: Api,
  records: Records,
  vault: Vault,
  owner: string,
  deadline: number,
  now: () => number,
) {
  const parsed = copyRequest.safeParse(body)
  if (!parsed.success)
    throw new GatewayError(400, 'Confirm the selected changes and check the routine fields.')
  const attempt = await prepare(parsed.data, records, vault, owner, now)
  const { source, post, key, digest, receipt } = attempt
  if (receipt) {
    if (receipt.digest === digest) return reconcile(attempt, client, records, vault, deadline)
    if (!receipt.saved) throw conflict('An earlier attempt is still unverified. Check that copy first.')
  }
  if (!isDeepStrictEqual(await client.source(source.id), source))
    throw conflict('The original has changed. Reload it and review the changes again.')
  const all = await client.readRoutines()
  if (all.partial)
    throw conflict('Could not check every routine for an existing copy. No new request was sent.')
  if (all.values.some((plan) => plan.title === post.routine.title))
    throw conflict('A routine with the copy name already exists. Inspect it in Hevy before proceeding.')

  // Re-read immediately before sending to narrow the window for an external edit.
  if (!isDeepStrictEqual(await client.source(source.id), source))
    throw conflict('The original has changed. Reload and review it again.')
  if (now() + 15000 >= deadline) throw conflict('Session ending. Reconnect before making a copy.')
  await records.put(key, JSON.stringify({ digest }), deadline)
  let created: string
  try {
    created = await client.create(post)
  } catch (error) {
    if (error instanceof GatewayError && [400, 401, 403, 429].includes(error.status)) {
      await records.erase(key)
      throw error
    }
    return uncertain
  }
  try {
    // Keep the acknowledged ID even if the provider's readback subsequently
    // fails. A different routine with identical fields must never replace it.
    const candidate: Receipt = { digest, candidate: vault.id(created) }
    await records.put(key, JSON.stringify(candidate), deadline)
    if (created === source.id) return uncertain
    const saved = await client.source(created)
    if (!sameRoutine(post.routine, saved)) return uncertain
    await records.put(key, JSON.stringify({ digest, saved: vault.id(saved.id) }), deadline)
    return { id: saved.id, title: saved.title }
  } catch (error) {
    if (error instanceof GatewayError && error.status === 401) throw error
    return uncertain
  }
}
