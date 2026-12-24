import { requireLocalDrafts } from '../../scripts/guard-packet'
/** Check the real build, response headers and policy routes in a clean browser. */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { chromium } from '@playwright/test'
import { catalog, type AppId } from '../../packages/core/catalog'
import { buildGateway } from './server'

const writeDrafts = process.argv.includes('--write-drafts')
const requested = process.argv.slice(2).filter((value) => value !== '--write-drafts')
const targets = requested.length ? requested : Object.keys(catalog)
if (writeDrafts) requireLocalDrafts(targets)
const app = await buildGateway()
const address = await app.listen({ port: 0, host: '127.0.0.1' })
const browser = await chromium.launch(
  existsSync('/usr/bin/chromium') ? { executablePath: '/usr/bin/chromium' } : {},
)
try {
  for (const slug of targets) {
    assert(
      Object.hasOwn(catalog, slug) && existsSync('dist/' + slug + '/index.html'),
      'Build ' + slug + ' first',
    )
    const name = catalog[slug as AppId].name
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
    const problems: string[] = []
    page.setDefaultTimeout(18000)
    page.on('pageerror', (error) => problems.push(error.message))
    page.on('console', (msg) => {
      if (msg.type() === 'error') problems.push(msg.text())
    })
    page.on('response', (response) => {
      if (response.status() >= 400) problems.push(response.url())
    })
    await page.route('**/*', (route) => {
      if (new URL(route.request().url()).origin === address) return route.continue()
      problems.push('Unexpected external request')
      return route.abort()
    })
    const home = address + '/' + slug + '/'
    const response = await page.goto(home)
    assert(response?.headers()['content-security-policy']?.includes("connect-src 'self'"))
    await page.getByRole('button', { name: 'Connect Hevy' }).first().waitFor()
    assert.equal(await page.title(), name)
    if (slug === 'gym-court') {
      await page.getByRole('button', { name: 'View evidence' }).click()
      await page.getByText('Exhibit A', { exact: true }).waitFor()
      await page.keyboard.press('Escape')
      await page.getByRole('button', { name: 'Hear defense' }).click()
      await page.getByText('The defense', { exact: true }).waitFor()
      await page.keyboard.press('Escape')
      await page.getByRole('button', { name: 'Not guilty' }).click()
      await page.getByRole('heading', { name: 'Acquitted' }).waitFor()
    }
    for (const path of ['privacy', 'terms', 'support']) {
      await page.goto(home + path)
      await page
        .getByRole('heading', { name: new RegExp(path, 'i') })
        .first()
        .waitFor()
      if (writeDrafts) {
        const draft = await page.locator('main').evaluate((root) =>
          Array.from(root.querySelectorAll('h1,h2,p,small'), (el) => {
            const prefix = el.tagName === 'H1' ? '# ' : el.tagName === 'H2' ? '## ' : ''
            return prefix + el.textContent?.trim()
          }).join('\n\n'),
        )
        assert(draft.includes('Local evaluation draft.'), 'Only local policy drafts can be exported')
        const folder = 'releases/' + slug + '/' + catalog[slug as AppId].version
        mkdirSync(folder, { recursive: true })
        writeFileSync(folder + '/' + path + '.md', draft + '\n')
      }
    }
    await page.close()
    assert.deepEqual(problems, [])
    console.log(name + ' · production assets, isolated sample, CSP and policy pages passed')
  }
} finally {
  await browser.close()
  await app.close()
}
