import { build } from 'vite'
import { existsSync, readFileSync } from 'node:fs'
import { catalog, type AppId } from '../packages/core/catalog'
import react from '@vitejs/plugin-react'
import { disclosures } from '../packages/core/disclosures'
import { entries } from '../packages/core/entries'

const requested = process.argv.slice(2)
const targets = requested.length ? requested : Object.keys(catalog)
for (const slug of targets) {
  if (!Object.hasOwn(catalog, slug) || !existsSync('apps/' + slug + '/App.tsx'))
    throw Error('Missing app ' + slug)
  const product = catalog[slug as AppId]
  await build({
    configFile: false,
    base: '/' + slug + '/',
    logLevel: 'warn',
    plugins: [
      react(),
      {
        name: 'one-app',
        enforce: 'pre',
        transform(code, id) {
          // Keep the public guide and privacy copy isolated to this release.
          for (const [field, data] of Object.entries({ entries, disclosures })) {
            if (id.endsWith('/packages/core/' + field + '.ts')) {
              return 'export const ' + field + ' = ' + JSON.stringify({ [slug]: data[slug as AppId] })
            }
          }
          if (id.endsWith('/packages/ui/main.tsx'))
            return code.replaceAll('../../apps/*/', '../../apps/' + slug + '/')
        },
        transformIndexHtml(html) {
          return html
            .replace('Training tools', product.name)
            .replace(
              '</head>',
              '<link rel="icon" type="image/png" sizes="512x512" href="/' + slug + '/icon.png" />\n</head>',
            )
        },
        generateBundle() {
          this.emitFile({
            type: 'asset',
            fileName: 'icon.png',
            source: readFileSync('apps/' + slug + '/icon.png'),
          })
        },
      },
    ],
    // The production graph contains exactly one app and one fixture.
    // Request them alongside the shell instead of a second round trip.
    build: {
      cssCodeSplit: false,
      rollupOptions: { output: { inlineDynamicImports: true } },
      emptyOutDir: true,
      outDir: 'dist/' + slug,
      assetsInlineLimit: 0,
    },
  })
  console.info('Built', product.name, product.version)
}
