import type { Page } from '@playwright/test'

export async function capture(page: Page, shot: (n: number) => Promise<void>) {
  await page.getByText('3 items to review', { exact: true }).waitFor()
  await shot(1)
  await page.getByText('Unusual load', { exact: true }).click()
  await page.getByText('Inspect 6 source sets').waitFor()
  await shot(2)
  await page.getByLabel('Routine', { exact: true }).selectOption('sample-lower')
  await page.getByRole('button', { name: 'Scan routine', exact: true }).click()
  await page.getByText('No issues flagged').waitFor()
  await shot(3)
}
