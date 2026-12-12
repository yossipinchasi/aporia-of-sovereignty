import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

async function audit(page: Page, label: string) {
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
  const v = r.violations.map((x) => `${label}: [${x.impact}] ${x.id} — ${x.help} (${x.nodes.length}) e.g. ${x.nodes[0]?.target.join(' ')} :: ${x.nodes[0]?.failureSummary?.split('\n')[1] ?? ''}`)
  if (v.length) console.log(v.join('\n'))
  return v
}

test('accessibility audit across phases', async ({ page }) => {
  test.skip(test.info().project.name !== 'desktop')
  const all: string[] = []
  await page.goto('/')
  await page.evaluate(() => localStorage.clear())
  await page.goto('/')
  all.push(...(await audit(page, 'title')))
  await page.getByRole('button', { name: 'Found a civilization' }).click()
  await page.getByRole('button', { name: 'Skip' }).click()
  all.push(...(await audit(page, 'naming')))
  await page.getByLabel('What will your city be called?').fill('Axia')
  await page.getByRole('button', { name: 'Found the city' }).click()
  await page.locator('button.inq').first().click()
  all.push(...(await audit(page, 'founder')))
  await page.locator('button.opt').first().click()
  all.push(...(await audit(page, 'consequence')))
  await page.keyboard.press('c')
  all.push(...(await audit(page, 'companion')))
  await page.keyboard.press('Escape')
  // jump via demo to citizen
  await page.getByRole('button', { name: 'Save & exit' }).click()
  await page.getByRole('button', { name: 'Demonstration' }).click()
  await page.locator('.demo-item').nth(2).getByRole('button', { name: 'Play' }).click()
  await page.getByRole('button', { name: 'Continue' }).click({ timeout: 15000 })
  all.push(...(await audit(page, 'reversal')))
  await page.getByRole('button', { name: 'Continue' }).click()
  await page.getByRole('button', { name: 'Read the notice' }).click()
  await page.getByRole('button', { name: 'Continue' }).click()
  await page.getByRole('radio', { name: 'I cannot yet tell' }).click()
  all.push(...(await audit(page, 'first-judgment')))
  await page.getByRole('button', { name: 'Go out into the city' }).click()
  await page.locator('button.act', { hasText: 'Read the public press' }).click()
  all.push(...(await audit(page, 'citizen')))
  await page.getByRole('button', { name: 'Decide what you will do' }).click()
  await page.getByRole('radiogroup', { name: 'Your action' }).getByRole('radio').first().click()
  await page.getByRole('button', { name: 'Commit to this' }).click()
  await page.waitForTimeout(4500)
  all.push(...(await audit(page, 'revelation')))
  await page.getByRole('button', { name: 'The Civilization You Created' }).click()
  all.push(...(await audit(page, 'portrait')))
  expect(all, all.join('\n')).toEqual([])
})
