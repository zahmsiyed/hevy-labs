import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import AxeBuilder from '@axe-core/playwright'
import { sample } from './sample'
for (const width of [390, 1280])
  test('evidence, matching rules and order experiment at ' + width, async ({ page }) => {
    test.setTimeout(60_000)
    await page.setViewportSize({ width, height: 850 })
    await page.goto('/first-dibs/')
    const button = (name: string | RegExp) =>
      page.getByRole('button', { name, exact: typeof name === 'string' })
    const check = async () => {
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze()
      expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([])
    }
    await expect(page.getByText('+2 reps', { exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'More reps when first.' })).toBeVisible()
    await button('Pairing rules').press('Enter')
    await expect(page.getByText('Same lift, same load')).toBeVisible()
    await button('Back to pairs').click()
    await button(/^Pair 1,/).press('Space')
    await expect(page.getByText(/Upper body A/)).toBeVisible()
    await check()
    await button('lb').click()
    await expect(button(/^Pair 1, 66.14 lb/)).toBeVisible()
    await button('kg').click()
    await page.getByLabel('Logged order matches training order').uncheck()
    await expect(button(/^Pair 1,/)).toHaveCount(0)
    await page.getByLabel('Logged order matches training order').check()
    await button('Plan a four-session test').click()
    await page.getByLabel('Working load').selectOption('25')
    await page.getByLabel('Start date').fill('2026-09-01')
    await page.getByLabel('Order, load and effort matched my plan').check()
    await expect(page.getByText(/averaged \+1.5 reps/)).toBeVisible()
    const file = page.waitForEvent('download')
    await button('Export plan').click()
    const saved = await file
    expect(saved.suggestedFilename()).toBe('first-dibs-experiment.txt')
    const plan = await readFile(await saved.path(), 'utf8')
    expect(plan).toContain('Target 25 kg · 2 reps in reserve')
    expect(plan.match(/Session \d — [\w ]+?(?= {4})/g)).toEqual([
      'Session 1 — First',
      'Session 2 — Third or later',
      'Session 3 — Third or later',
      'Session 4 — First',
    ])
    await check()
    await button('Results').click()
    await page.getByLabel('Priority lift').selectOption({ label: 'Cable fly' })
    await expect(page.getByRole('heading', { name: 'No comparable pairs' })).toBeVisible()
    await expect(page.getByText('More reps when first.')).toHaveCount(0)
    await button('Plan a four-session test').click()
    await expect(button('Export plan')).toBeVisible()
  })

test('connected views require actual order confirmation and withhold a direction below four pairs', async ({
  page,
}) => {
  const workouts = structuredClone(sample.workouts.slice(0, 6))
  for (const workout of workouts) {
    for (const exercise of workout.exercises) {
      for (const set of exercise.sets) set.reps = 9
    }
  }
  await page.setViewportSize({ width: 320, height: 850 })
  await page.route('**/api/first-dibs/session', (route) =>
    route.fulfill({ json: { connected: true, configured: true } }),
  )
  await page.route('**/api/first-dibs/data', (route) =>
    route.fulfill({ json: { routines: [], workouts, partial: false } }),
  )
  await page.goto('/first-dibs/')
  const confirmation = page.getByLabel('Logged order matches training order')
  await expect(confirmation).not.toBeChecked()
  const pairs = page.getByRole('button', { name: /^Pair / })
  await expect(pairs).toHaveCount(0)
  await confirmation.check()
  await expect(page.getByText(/Only 3 of 4 pairs/)).toBeVisible()
  await expect(pairs).toHaveCount(3)
  await expect(page.getByText('Even at the median.')).toHaveCount(0)
  await expect(pairs.first()).toHaveAccessibleName(/first 9 reps, later 9 reps, difference 0/)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  await page.getByLabel('Priority lift').selectOption({ label: 'Cable fly' })
  await expect(confirmation).not.toBeChecked()
})
test('the featured pair opens each dated workout and the selected exercise position', async ({ page }) => {
  await page.goto('/first-dibs/')
  const pair = page.getByRole('region', { name: 'First matched pair' })
  for (const [i, title] of ['Upper body B', 'Upper body A'].entries()) {
    await pair.getByRole('button').nth(i).click()
    await expect(pair).toContainText(title)
    await expect(pair.locator('li strong')).toHaveText('Incline dumbbell press')
  }
})
