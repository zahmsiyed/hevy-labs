import type { Page } from '@playwright/test'
export async function capture(page: Page, shot: (n: number) => Promise<void>) {
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await button('Rotations').waitFor()
  await page.evaluate(() => document.fonts.ready)
  await shot(1)
  await button('Rotations').click()
  await page.getByText('6 of 6 cycles complete').waitFor()
  await page.evaluate(async () => {
    await Promise.allSettled(document.getAnimations().map((animation) => animation.finished))
  })
  await page.mouse.move(0, 0)
  await shot(2)
  await page.getByRole('button', { name: /Longest gap/ }).click()
  await page.getByRole('dialog').waitFor()
  await shot(3)
}
