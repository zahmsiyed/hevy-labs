import type { Page } from '@playwright/test'
export async function capture(page: Page, shot: (n: number) => Promise<void>) {
  await page.getByRole('button', { name: 'Combined' }).click()
  await shot(1)
  await page.getByRole('button', { name: /Summit Gym/ }).click()
  await page.getByRole('button', { name: 'By gym' }).click()
  await shot(2)
  await page.getByRole('button', { name: 'Preview plan' }).click()
  await shot(3)
}
