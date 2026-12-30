import { existsSync } from 'node:fs'
import { catalog, type AppId } from '../packages/core/catalog'

// The hosting branch has no release packets. Never overwrite existing approvals.
export function requireLocalDrafts(targets: string[]) {
  if (process.env.VERCEL || process.env.LIFT_STAGE || process.env.HEVY_APPS || process.env.POLICY_APPROVED)
    throw Error('Only export draft packets in a local sample checkout.')
  for (const slug of targets) {
    if (!Object.hasOwn(catalog, slug) || existsSync('releases/' + slug + '/' + catalog[slug as AppId].version))
      throw Error('Use a new local release folder for draft packets.')
  }
}
