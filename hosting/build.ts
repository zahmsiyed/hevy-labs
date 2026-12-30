import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempDisposableSync, renameSync, symlinkSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { build } from 'esbuild'
import { catalog, type AppId } from '../packages/core/catalog'

const id = process.argv[2] as AppId
const revision = process.env.VERCEL_GIT_COMMIT_SHA || process.env.RELEASE_SHA
if (!Object.hasOwn(catalog, id) || !revision || !/^[a-f0-9]{40}$/.test(revision))
  throw Error('Supply an app ID and an exact source revision')
if (existsSync('.hosted')) throw Error('Build each project in its own clean checkout')
const pilot = process.env.LIFT_STAGE === 'owner-test'
const reviewed = process.env.POLICY_APPROVED === 'true'
if (pilot && (!reviewed || !process.env.VITE_CONTACT || !process.env.VITE_HOSTING_DISCLOSURE))
  throw Error('The owner pilot requires approved public disclosures')
using dir = mkdtempDisposableSync(resolve('.build-'))
for (const path of ['packages', 'apps/' + id, 'index.html', 'package.json', 'tsconfig.json']) {
  cpSync(path, join(dir.path, path), {
    recursive: true,
    filter: (p) => !/(^|\/)(node_modules|\.env[^/]*)$/.test(p),
  })
}
symlinkSync(resolve('node_modules'), join(dir.path, 'node_modules'), 'dir')
// Do not inherit provider secrets or arbitrary VITE_* variables in the client build.
execFileSync(process.execPath, ['--import', 'tsx', resolve('scripts/build.ts'), id], {
  cwd: dir.path,
  stdio: 'inherit',
  env: {
    PATH: process.env.PATH,
    NODE_ENV: 'production',
    VITE_SOURCE_REVISION: revision,
    VITE_OWNER_TEST: pilot ? 'true' : 'false',
    VITE_CONTROLLER: 'Zahm Siyed',
    VITE_HOSTED_SAMPLE: pilot ? 'false' : 'true',
    VITE_CONTACT: reviewed ? process.env.VITE_CONTACT : '',
    VITE_HOSTING_DISCLOSURE: reviewed ? process.env.VITE_HOSTING_DISCLOSURE : '',
  },
})
mkdirSync('.hosted')
renameSync(join(dir.path, 'dist', id), '.hosted/' + id)
cpSync('THIRD_PARTY_NOTICES.md', '.hosted/notices.txt')
await build({
  entryPoints: ['hosting/handler.ts'],
  platform: 'node',
  target: 'node24',
  format: 'esm',
  packages: 'external',
  bundle: true,
  minifySyntax: true,
  outfile: 'hosting/generated.mjs',
  define: {
    RELEASE_ID: JSON.stringify(id),
    RELEASE_REVISION: JSON.stringify(revision),
    OWNER_TEST: JSON.stringify(pilot),
  },
})
