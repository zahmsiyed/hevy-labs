import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { sample } from './sample'
import { applyEdits, type CopyRequest } from '../../packages/routines/copy'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })

async function approveBoth(page: Page, name: string) {
  const approvals = page.getByRole('checkbox', { name: /Approve copy of/ })
  await expect(approvals).toHaveCount(2)
  await expect(button(page, name)).toBeDisabled()
  await approvals.first().check()
  await expect(button(page, name)).toBeDisabled()
  await approvals.last().check()
  await expect(button(page, name)).toBeEnabled()
}

for (const width of [390, 1280])
  test('Red Pen selects variants and verifies local copies at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 })
    const writes: string[] = []
    page.on('request', (r) => {
      if (r.method() === 'POST') writes.push(r.url())
    })
    await page.goto('/red-pen/')
    await expect(page.getByText('4 of 4')).toBeVisible()
    await expect(page.locator('ins').first()).toHaveText('4 × 8 @ 72.5 kg')
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze()
    expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([])
    await page.getByLabel('View calculation for Bench Press (Barbell)').click()
    await expect(page.getByText('Round each new weight').first()).toBeVisible()
    await button(page, 'Fewer sets').click()
    await button(page, 'Review edits').click()
    await expect(page.getByText('Which “rows”?')).toBeVisible()
    await expect(button(page, 'Show changes')).toBeDisabled()
    await button(page, 'Select all variations').click()
    await button(page, 'Show changes').click()
    const first = page.getByLabel('Include -1 set for Bent Over Row (Barbell)')
    await first.uncheck()
    await expect(button(page, 'Review 1 copy')).toBeEnabled()
    await first.check()
    await button(page, 'Review 2 copies').click()
    await approveBoth(page, 'Confirm rehearsal')
    await button(page, 'Back to edits').click()
    await button(page, 'Review 2 copies').click()
    await approveBoth(page, 'Confirm rehearsal')
    await button(page, 'Confirm rehearsal').click()
    await expect(page.getByText('Sample copy verified in memory')).toHaveCount(2)
    await expect(page.getByText('Originals preserved', { exact: false })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    expect(writes).toEqual([])
  })

test('Red Pen blocks ambiguous or unsupported notes and combines two requested operations', async ({
  page,
}) => {
  await page.goto('/red-pen/')
  await page.getByLabel('Coach’s note').fill('Delete my routine')
  await button(page, 'Review edits').click()
  await expect(page.getByRole('alert')).toBeVisible()
  await expect(button(page, 'Review 2 copies')).toHaveCount(0)
  await button(page, 'Two edits').click()
  await button(page, 'Review edits').click()
  await button(page, 'Review 1 copy').click()
  await expect(page.getByText('5 × 8 @ 85 kg')).toBeVisible()
})

test('Red Pen pauses uncertain writes until unique readback and separate confirmation', async ({ page }) => {
  let count = 0
  let checks = 0
  let approved: CopyRequest
  await page.route('**/api/red-pen/session', (r) =>
    r.fulfill({ json: { configured: true, connected: true, writesEnabled: true } }),
  )
  await page.route('**/api/red-pen/data', (r) => r.fulfill({ json: { ...sample, partial: false } }))
  await page.route('**/api/red-pen/copy', (r) => {
    const { confirmed } = r.request().postDataJSON()
    expect(confirmed).toBe(true)
    expect(r.request().headers()['x-hevy-action']).toBe('1')
    count++
    if (count === 1) {
      approved = r.request().postDataJSON()
      return r.abort()
    }
    return r.fulfill({ status: 403, json: { error: 'Quota reached' } })
  })
  await page.route('**/api/red-pen/check-copy', (r) => {
    checks++
    expect(r.request().method()).toBe('POST')
    expect(r.request().headers()['x-hevy-action']).toBe('1')
    expect(r.request().postDataJSON()).toEqual({ plan: approved })
    if (checks === 1) return r.fulfill({ status: 202, json: { outcome: 'uncertain' } })
    return r.fulfill({ json: { id: 'new-1', title: approved.source.title + ' · Red Pen' } })
  })
  await page.goto('/red-pen/')
  await button(page, 'Deload').click()
  await button(page, 'Review edits').click()
  await button(page, 'Review 2 copies').click()
  await approveBoth(page, 'Confirm and create')
  await button(page, 'Confirm and create').evaluate((e: HTMLButtonElement) => {
    e.click()
    e.click()
  })
  await expect(page.getByText('Save unconfirmed.', { exact: false })).toBeVisible()
  await expect(page.getByText('Waiting for the previous copy')).toBeVisible()
  expect(count).toBe(1)
  await button(page, 'Check saved copy').click()
  await expect(page.getByText(/No unique match verified/)).toBeVisible()
  await expect(button(page, 'Confirm remaining copy')).toHaveCount(0)
  await button(page, 'Check saved copy').click()
  await expect(page.getByText('One exact matching copy verified against the receipt')).toBeVisible()
  expect(checks).toBe(2)
  expect(count).toBe(1)
  await button(page, 'Confirm remaining copy').click()
  await expect(page.getByText('Free accounts allow four', { exact: false })).toBeVisible()
  expect(count).toBe(2)
  const report = page.waitForEvent('download')
  await button(page, 'Export preview').click()
  expect((await report).suggestedFilename()).toBe('red-pen-private-preview.json')
})

for (const status of [409, 202]) {
  test(
    'Red Pen never promotes an existing match without a receipt after status ' + status,
    async ({ page }) => {
      let creates = 0
      let checks = 0
      const source = sample.routines[0]
      const existing = {
        ...source,
        id: 'already-there',
        title: source.title + ' · Red Pen',
        exercises: source.exercises.map((e) =>
          e.index >= 2 ? e : applyEdits(e, [{ kind: 'load', amount: -10, index: e.index }], 2.5),
        ),
      }
      await page.route('**/api/red-pen/session', (route) =>
        route.fulfill({ json: { configured: true, connected: true, writesEnabled: true } }),
      )
      await page.route('**/api/red-pen/data', (route) =>
        route.fulfill({ json: { ...sample, routines: [...sample.routines, existing], partial: false } }),
      )
      await page.route('**/api/red-pen/copy', (route) => {
        creates++
        return route.fulfill({
          status,
          json: status === 409 ? { error: 'Already exists' } : { outcome: 'uncertain' },
        })
      })
      await page.route('**/api/red-pen/check-copy', (route) => {
        checks++
        return route.fulfill({ status: 409, json: { error: 'Missing receipt' } })
      })
      await page.goto('/red-pen/')
      for (const name of ['Deload', 'Review edits', 'Review 2 copies']) await button(page, name).click()
      await approveBoth(page, 'Confirm and create')
      await button(page, 'Confirm and create').click()
      if (status === 409) {
        await expect(page.getByText(/Copy blocked before creation/)).toBeVisible()
      } else {
        await expect(page.getByText(/Save unconfirmed/)).toBeVisible()
        await button(page, 'Check saved copy').click()
        await expect(page.getByText(/No matching receipt/)).toBeVisible()
      }
      await expect(page.getByText('Waiting for the previous copy')).toBeVisible()
      await expect(button(page, 'Confirm remaining copy')).toHaveCount(0)
      await expect(button(page, 'Check saved copy')).toHaveCount(0)
      expect(creates).toBe(1)
      expect(checks).toBe(status === 409 ? 0 : 1)
    },
  )
}

test('Red Pen keeps a specifically named edit independent of row variant selection', async ({ page }) => {
  await page.goto('/red-pen/')
  await page
    .getByLabel('Coach’s note')
    .fill('Remove one set from rows and increase the load on seated row by 5%.')
  await button(page, 'Review edits').click()
  await page.getByRole('checkbox', { name: /Bent Over Row/ }).check()
  await button(page, 'Show changes').click()
  await expect(page.getByLabel('Include -1 set for Bent Over Row (Barbell)')).toBeChecked()
  await expect(page.getByLabel('Include 5% for Seated Row (Cable)')).toBeChecked()
  await expect(button(page, 'Review 2 copies')).toBeEnabled()
})
