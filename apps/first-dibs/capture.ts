import type { Page } from '@playwright/test'

export async function capture(page: Page, shot: (n: number) => Promise<void>) {
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click()
  await page.getByRole('heading', { name: 'More reps when first.' }).waitFor()
  await page.evaluate(() => document.fonts.ready)
  await click('Pairing rules')
  await page.getByText('Same lift, same load').waitFor()
  await page.mouse.move(0, 0)
  await shot(1)
  await click('Back to pairs')
  await page.getByRole('button', { name: /^Pair 1,/ }).click()
  await page
    .getByText(/Upper body A/)
    .first()
    .waitFor()
  await page.mouse.move(0, 0)
  await shot(2)
  await click('Plan a four-session test')
  await page.getByRole('button', { name: 'Export plan' }).waitFor()
  await page.getByLabel('Start date').fill('2027-01-04')
  await page.getByLabel('Start date').blur()
  await page.mouse.move(0, 0)
  await shot(3)
}
