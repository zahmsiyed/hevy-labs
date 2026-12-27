import type { Page } from '@playwright/test'

export async function capture(page: Page, shot: (n: number) => Promise<void>) {
  const tap = (name: string) => page.getByRole('button', { name, exact: true }).click()
  await page.getByText('4 of 4', { exact: true }).waitFor()
  await tap('Fewer sets')
  await tap('Review edits')
  await page.getByText('Which “rows”?').waitFor()
  await tap('Select all variations')
  await shot(1)
  await tap('Show changes')
  await page.getByText('2 of 2', { exact: true }).waitFor()
  await page.getByLabel('View calculation for Bent Over Row (Barbell)').click()
  await shot(2)
  await tap('Review 2 copies')
  for (const checkbox of await page.getByRole('checkbox', { name: /Approve copy of/ }).all())
    await checkbox.check()
  await tap('Confirm rehearsal')
  await page.getByText('Rehearsal complete').waitFor()
  await shot(3)
}
