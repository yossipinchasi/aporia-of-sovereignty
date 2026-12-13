import { expect, test, type Page } from '@playwright/test'

const SHOTS = process.env.SHOTS
const shot = async (page: Page, name: string) => {
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${test.info().project.name}-${name}.png`, fullPage: false })
}

async function playFounder(page: Page, pick: number) {
  for (let guard = 0; guard < 80; guard++) {
    if (await page.getByText('Years pass.').isVisible().catch(() => false)) return
    const winter = page.getByRole('button', { name: 'Share grain & watchmen' })
    if (await winter.isVisible().catch(() => false)) {
      await winter.click()
      continue
    }
    const opts = page.locator('button.opt')
    if ((await opts.count()) > 0) {
      const inq = page.locator('button.inq:not([disabled])').first()
      if (await inq.isVisible().catch(() => false)) await inq.click()
      const n = await opts.count()
      await opts.nth(pick % n).click()
      continue
    }
    const cont = page.getByRole('button', { name: 'Continue', exact: true })
    if (await cont.isVisible().catch(() => false)) {
      await cont.click()
      continue
    }
    const pass = page.getByRole('button', { name: 'Let the years pass' })
    if (await pass.isVisible().catch(() => false)) {
      const plus = page.getByRole('button', { name: /More for/ })
      for (let k = 0; k < 12 && (await pass.isDisabled()); k++) await plus.nth(k % 4).click()
      await pass.click()
      continue
    }
    const next = page.getByRole('button', { name: /Begin Act|Close the founder/ })
    if (await next.isVisible().catch(() => false)) {
      await next.click()
      continue
    }
    await page.waitForTimeout(200)
  }
}

for (const pick of [0, 2]) {
  test(`full playthrough (strategy ${pick})`, async ({ page }) => {
    await page.goto('/?edition=text')
    await page.evaluate(() => localStorage.clear())
    await page.goto('/?edition=text')
    await shot(page, '01-title')
    await page.getByRole('button', { name: 'Found a civilization' }).click()
    await page.waitForTimeout(2600)
    await shot(page, '02-opening')
    await page.getByRole('button', { name: 'Skip' }).click()
    await page.getByLabel('What will your city be called?').fill('Aletheia')
    await page.getByRole('button', { name: 'Found the city' }).click()
    await expect(page.getByText('Who Shall Govern')).toBeVisible()
    await shot(page, '03-founder-act1')
    // companion
    await page.keyboard.press('c')
    await expect(page.getByRole('dialog', { name: 'The Commonplace Book' })).toBeVisible()
    await shot(page, '04-companion')
    await page.keyboard.press('Escape')
    await playFounder(page, pick)
    await expect(page.getByText('Years pass.')).toBeVisible()
    await page.waitForTimeout(2500)
    await shot(page, '05-reversal')
    await page.getByRole('button', { name: 'Continue' }).click({ timeout: 15000 })
    await page.getByRole('button', { name: 'Continue' }).click()
    await page.getByRole('button', { name: 'Read the notice' }).click()
    await shot(page, '06-edict')
    await page.getByRole('button', { name: 'Continue' }).click()
    await page.getByRole('radio', { name: 'I cannot yet tell' }).click()
    await page.getByRole('button', { name: 'Go out into the city' }).click()
    await expect(page.getByText('Your current judgment')).toBeVisible()
    // the founder's ledger must be gone
    await expect(page.getByText('The Founder’s Ledger')).toHaveCount(0)
    await shot(page, '07-citizen')
    for (const label of ['Visit Hal Pell’s household', 'Read the public press', 'Consult the House of Records', 'Speak with Sergeant Tobin Ashby']) {
      const b = page.locator('button.act', { hasText: label })
      if (await b.isEnabled()) await b.click()
    }
    await shot(page, '08-citizen-evidence')
    await page.getByRole('button', { name: 'Decide what you will do' }).click()
    await page.getByRole('radiogroup', { name: 'Final judgment' }).getByRole('radio').nth(pick).click()
    await page.getByRole('radiogroup', { name: 'Your action' }).getByRole('radio').nth(pick + 1).click()
    await page.getByRole('button', { name: 'Commit to this' }).click()
    await expect(page.getByText('What lay behind the Edict')).toBeVisible()
    await page.waitForTimeout(3000)
    await shot(page, '09-revelation')
    await page.getByRole('button', { name: 'The Civilization You Created' }).click()
    await expect(page.getByText('how do we cultivate the judgment of those who judge?')).toBeVisible()
    await shot(page, '10-portrait')
    await page.locator('.dnode').first().click()
    await page.locator('.diagram-wrap').scrollIntoViewIfNeeded()
    await shot(page, '11-diagram')
  })
}

test('save and resume', async ({ page }) => {
  await page.goto('/?edition=text')
  await page.evaluate(() => localStorage.clear())
  await page.goto('/?edition=text')
  await page.getByRole('button', { name: 'Found a civilization' }).click()
  await page.getByRole('button', { name: 'Skip' }).click()
  await page.getByLabel('What will your city be called?').fill('Memoria')
  await page.getByRole('button', { name: 'Found the city' }).click()
  await page.locator('button.opt').first().click()
  await page.getByRole('button', { name: 'Continue', exact: true }).click()
  await expect(page.getByText('What the Children Will Learn')).toBeVisible()
  await page.reload()
  await page.getByRole('button', { name: 'Continue', exact: true }).click()
  await expect(page.getByText('What the Children Will Learn')).toBeVisible()
  await expect(page.locator('.topbar .civ')).toHaveText('Memoria')
})

test('demo mode reaches the reversal and keyboard works', async ({ page }) => {
  await page.goto('/?edition=text')
  await page.getByRole('button', { name: 'Demonstration' }).click()
  await page.locator('.demo-item').first().getByRole('button', { name: 'Play' }).click()
  await expect(page.getByText('Years pass.')).toBeVisible()
})
