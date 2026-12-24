import type { Page } from '@playwright/test'
export async function capture(page: Page, shot: (n: number) => Promise<void>) {
  await page.getByText('+33.3%').waitFor()
  await shot(1)
  await page.getByText('All attempts').click()
  await shot(2)
  await page.getByText('Show latest').click()
  await page.getByLabel('Rep target').fill('16')
  await page.getByText('Make target card').click()
  await shot(3)
}
