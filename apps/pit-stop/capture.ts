import type { Page } from '@playwright/test'
export async function capture(page: Page, shot: (n: number) => Promise<void>) {
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await button('Start loading').waitFor()
  await page.evaluate(() => document.fonts.ready)
  await shot(1)
  await button('Full sequence').click()
  await page.getByRole('dialog').waitFor()
  await shot(2)
  await button('Close').click()
  await button('Start loading').click()
  await button('Set loaded · Next').click()
  await button('Set loaded · Next').click()
  await button('Remove a 10 kg pair').click()
  await page.getByText(/Replanned/).waitFor()
  await page.mouse.move(0, 0)
  await shot(3)
}
