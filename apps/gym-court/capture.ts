import type { Page } from '@playwright/test'
export async function capture(page: Page, shot: (n: number) => Promise<void>) {
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click()
  await page.getByRole('heading', { name: 'False advertising.' }).waitFor()
  await shot(1)
  await click('View evidence')
  await shot(2)
  await click('Back to court')
  await click('Guilty')
  await click('Appeal ruling')
  await click('Not guilty')
  await shot(3)
}
