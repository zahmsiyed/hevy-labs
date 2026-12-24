import type { Page } from '@playwright/test'
export async function capture(page: Page, shot: (n: number) => Promise<void>) {
  const point = page.getByRole('button', { name: 'Later · 80 kg × 10 reps' })
  await point.waitFor()
  await page.evaluate(() => document.fonts.ready)
  await shot(1)
  await point.click()
  await page.getByRole('dialog').waitFor()
  await shot(2)
  await page.getByRole('button', { name: 'Compare this load' }).click()
  await page.getByRole('button', { name: '90 kg +2' }).click()
  await page.mouse.move(0, 0)
  await shot(3)
}
