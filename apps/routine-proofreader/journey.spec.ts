import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { sample } from './sample'

const button = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: typeof name === 'string' })

for (const width of [390, 1280]) {
  test('Routine Proofreader checks evidence, dismissals and a clean scan at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 })
    const writes: string[] = []
    page.on('request', (req) => {
      if (req.method() !== 'GET') writes.push(req.url())
    })
    await page.goto('/routine-proofreader/')
    await expect(page.getByText('3 items to review')).toBeVisible()
    const load = button(page, /Unusual load/)
    await expect(load).toContainText('80 kg planned vs 20–25 kg recently')
    await load.click()
    await expect(page.getByRole('img', { name: /Recent matching loads/ })).toBeVisible()
    await page.getByText('Inspect 6 source sets').click()
    await expect(page.getByText(/Full body [1-6]/)).toHaveCount(6)
    await button(page, 'lb').click()
    await expect(load).toContainText('176.37 lb planned')
    await expect(page.getByText(/Even that sits outside/)).toBeVisible()
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze()
    expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([])
    await button(page, 'Mark intentional').click()
    await expect(page.getByText('2 items to review')).toBeVisible()
    await button(page, /Dismissed 1/).click()
    await load.click()
    await button(page, 'Restore finding').click()
    await expect(page.getByText('3 items to review')).toBeVisible()
    for (const kind of [/Duplicate block/, /Missing target/, /Unusual load/]) {
      await button(page, kind).click()
      await button(page, 'Mark intentional').click()
    }
    await expect(page.getByText('Review complete')).toBeVisible()
    await expect(page.getByText('14 / 21 sets')).toBeVisible()
    await expect(page.getByText('4 / 7 blocks')).toBeVisible()
    await button(page, 'Scan routine').click()
    await expect(page.getByText('3 items to review')).toBeVisible()
    await page.getByLabel('Routine', { exact: true }).selectOption('sample-lower')
    await expect(page.getByText('Ready to scan')).toBeVisible()
    await button(page, 'Scan routine').click()
    await expect(page.getByText('No issues flagged')).toBeVisible()
    await expect(page.getByText('10 / 13 sets')).toBeVisible()
    await expect(page.getByText('3 / 4 blocks')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    expect(writes).toEqual([])
  })
}
test('Routine Proofreader limits a connected account without history to structural checks', async ({
  page,
}) => {
  await page.route('**/api/routine-proofreader/session', (route) =>
    route.fulfill({ json: { configured: true, connected: true, writesEnabled: false } }),
  )
  await page.route('**/api/routine-proofreader/data', (route) =>
    route.fulfill({ json: { ...sample, workouts: [], partial: false } }),
  )
  await page.goto('/routine-proofreader/')
  await expect(page.getByText('2 items to review')).toBeVisible()
  await expect(page.getByText(/No workout history/)).toBeVisible()
  await expect(button(page, /Unusual load/)).toHaveCount(0)
  await button(page, 'Coverage').click()
  await expect(page.getByText('0 / 21 sets')).toBeVisible()
  await expect(page.getByText('21 / 21 sets')).toBeVisible()
  await button(page, 'Sample').click()
  await expect(page.getByText('3 items to review')).toBeVisible()
})
test('an intentional exception can be undone at its original line', async ({ page }) => {
  await page.goto('/routine-proofreader/')
  const row = button(page, /Unusual load/)
  await row.click()
  await button(page, 'Mark intentional').click()
  const undo = button(page, /Restore Unusual load/)
  await expect(undo).toBeFocused()
  await undo.press('Enter')
  await expect(row).toBeFocused()
  await expect(row).toHaveAttribute('aria-expanded', 'false')
  await expect(page.getByText('3 items to review')).toBeVisible()
})
