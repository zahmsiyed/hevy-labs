import type { Page } from '@playwright/test'
export async function capture(page: Page, shot: (n: number) => Promise<void>) {
  await page.getByText('Added weight', { exact: true }).first().click()
  await shot(1)
  await page.getByRole('button', { name: 'System load' }).click()
  await shot(2)
  await page.getByRole('button', { name: 'Compare records' }).click()
  await shot(3)
}
