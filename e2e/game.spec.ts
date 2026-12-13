/**
 * Plays the 3D game from the title screen to the final report, the way a
 * player would: go to each person, press E, read, decide. Positions are
 * reached with a test hook that teleports the player next to a target;
 * everything else goes through the real interface.
 */
import { expect, test, type Page } from '@playwright/test'

type V2 = [number, number]
interface SceneLike {
  npcs: { id: string; name: string; pos: V2; marker?: string; interact?: string }[]
  items: { id: string; kind: string; pos: V2; marker?: string }[]
  objective: { title: string }
}

const SHOTS = process.env.SHOTS
async function shot(page: Page, name: string) {
  if (SHOTS) await page.waitForTimeout(1400)
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${test.info().project.name}-g${name}.png` })
}

const sceneOf = (page: Page) => page.evaluate(() => (window as unknown as { __aporia: { scene: () => unknown } }).__aporia.scene()) as Promise<SceneLike>
const phase = (page: Page) => page.evaluate(() => (window as unknown as { __aporia: { phase: () => string } }).__aporia.phase())
const stage = (page: Page) => page.evaluate(() => (window as unknown as { __aporia: { stage: () => string } }).__aporia.stage())

async function goTo(page: Page, pos: V2, id: string) {
  await page.evaluate(([x, z]) => (window as unknown as { __aporia: { teleport: (x: number, z: number) => void } }).__aporia.teleport(x, z), pos)
  await expect.poll(() => page.evaluate(() => (window as unknown as { __aporia: { near: () => string | null } }).__aporia.near()), { timeout: 5000 }).toBe(id)
}

async function closeDialogue(page: Page) {
  for (let k = 0; k < 12; k++) {
    if (!(await page.locator('.g-dialogue').isVisible())) return
    await page.keyboard.press('e')
    await page.waitForTimeout(120)
  }
}

async function interact(page: Page, pos: V2, id: string) {
  await goTo(page, pos, id)
  await page.keyboard.press('e')
  await page.waitForTimeout(200)
}

test('the 3D game can be played from the title to the final report', async ({ page }) => {
  test.setTimeout(600_000)
  const errors: string[] = []
  page.on('pageerror', (e) => { errors.push(String(e)); console.log('PAGEERROR', e.stack) })
  await page.goto('/')
  await page.evaluate(() => localStorage.clear())
  await page.goto('/')
  await page.getByRole('button', { name: 'New game' }).click()
  await page.getByRole('button', { name: 'Skip' }).click()
  await page.getByLabel('What will your city be called?').fill('Kallipolis')
  await page.getByRole('button', { name: 'Found the city' }).click()
  await expect(page.locator('.g-objective')).toContainText('Meet the Council')
  await page.waitForTimeout(1500)
  console.log('STEP 01-start'); await shot(page, '01-start')

  let decrees = 0
  let first = true
  for (let guard = 0; guard < 80 && (await phase(page)) === 'founder'; guard++) {
    const st = await stage(page)
    if (st === 'counsel') {
      const sc = await sceneOf(page)
      const talk = sc.npcs.find((n) => n.marker === 'talk')
      if (talk) {
        await interact(page, talk.pos, talk.id)
        if (first) {
          await expect(page.locator('.g-dialogue')).toBeVisible()
          console.log('STEP 02-counsel'); await shot(page, '02-counsel')
          first = false
        }
        await closeDialogue(page)
        continue
      }
      // look into one matter in the city before the first decree
      const inq = sc.items.find((i) => i.kind === 'inquiry')
      if (inq && decrees === 0 && sc.items.filter((i) => i.kind === 'inquiry').length > 1) {
        await interact(page, inq.pos, inq.id)
        await expect(page.locator('.g-dialogue')).toBeVisible()
        await closeDialogue(page)
        continue
      }
      const dec = sc.items.find((i) => i.kind === 'decree' || i.kind === 'winter')!
      await interact(page, dec.pos, dec.id)
      if (dec.kind === 'winter') {
        await expect(page.getByRole('dialog', { name: 'The Long Winter' })).toBeVisible()
        console.log('STEP 04-winter'); await shot(page, '04-winter')
        for (let k = 0; k < 3; k++) {
          await page.keyboard.press('1')
          await page.waitForTimeout(900)
        }
        await page.getByRole('button', { name: 'Continue' }).click()
      } else {
        await expect(page.getByRole('dialog', { name: /^Decree/ })).toBeVisible()
        if (decrees === 0) console.log('STEP 03-decree'); await shot(page, '03-decree')
        const seals = page.locator('.g-seal:not([disabled])')
        await seals.nth(decrees % (await seals.count())).click()
        await page.getByRole('button', { name: 'Seal the decree' }).click()
      }
      decrees++
      await page.waitForTimeout(600)
      if (decrees === 1) console.log('STEP 05-consequence'); await shot(page, '05-consequence')
      await closeDialogue(page)
      continue
    }
    if (st === 'consequence') {
      await closeDialogue(page)
      await page.waitForTimeout(300)
      continue
    }
    if (st === 'allocate') {
      await expect(page.getByRole('region', { name: 'Governance view' })).toBeVisible()
      const pass = page.getByRole('button', { name: 'Let the years pass' })
      const plus = page.getByRole('button', { name: /^More for/ })
      for (let k = 0; k < 12 && (await pass.isDisabled()); k++) await plus.nth(k % 4).click()
      if (decrees <= 3) console.log('STEP 06-governance'); await shot(page, '06-governance')
      await pass.click()
      continue
    }
    if (st === 'interlude') {
      const next = page.getByRole('button', { name: /Begin Act|founder’s era ends/ })
      await expect(next).toBeVisible({ timeout: 20000 })
      if (decrees <= 3) console.log('STEP 07-years'); await shot(page, '07-years')
      await next.click()
      await page.waitForTimeout(800)
      continue
    }
    await page.waitForTimeout(200)
  }
  expect(decrees).toBe(11) // ten decrees and the winter

  // the reversal
  await expect(page.getByText('No longer available to you').first()).toBeVisible({ timeout: 10000 })
  console.log('STEP 08-reversal'); await shot(page, '08-reversal')
  await page.getByRole('button', { name: 'Continue' }).click({ timeout: 15000 })
  await page.getByRole('button', { name: 'Wake' }).click()
  await page.waitForTimeout(1200)
  console.log('STEP 09-citizen-wakes'); await shot(page, '09-citizen-wakes')
  // the governance view is gone
  await page.keyboard.press('g')
  await expect(page.locator('.g-banner')).toContainText('belonged to the founder')
  let sc = await sceneOf(page)
  const notice = sc.items.find((i) => i.kind === 'notice')!
  await interact(page, notice.pos, notice.id)
  await expect(page.getByRole('dialog', { name: 'The Harbour Edict' })).toBeVisible()
  console.log('STEP 10-edict'); await shot(page, '10-edict')
  await page.getByRole('button', { name: 'Continue' }).click()
  await page.getByRole('radio', { name: 'I cannot yet tell' }).click()
  await page.getByRole('button', { name: 'Go out into the city' }).click()
  expect(await phase(page)).toBe('citizen')

  // investigate: every keeper, until the days run out
  sc = await sceneOf(page)
  let found = 0
  let closed = 0
  for (const n of sc.npcs.filter((x) => x.interact?.startsWith('action:'))) {
    const days = await page.locator('.g-status .g-days i.on').count()
    if (days === 0) break
    await interact(page, n.pos, n.id)
    if (await page.locator('.g-dialogue.k-closed').isVisible()) closed++
    await closeDialogue(page)
    if (await page.getByRole('dialog', { name: 'What you found' }).isVisible()) {
      if (found === 0) console.log('STEP 11-findings'); await shot(page, '11-findings')
      found++
      await page.getByRole('button', { name: 'Add to journal' }).click()
    }
  }
  expect(found).toBeGreaterThan(0)
  // the journal
  await page.keyboard.press('j')
  await expect(page.getByRole('dialog', { name: 'Your journal' })).toBeVisible()
  await page.locator('.g-rate button', { hasText: 'Credible' }).first().click()
  console.log('STEP 12-journal'); await shot(page, '12-journal')
  await page.getByRole('tab', { name: 'My judgment' }).click()
  await page.getByRole('button', { name: 'I am ready to decide' }).click()
  await page.getByRole('radiogroup', { name: 'Your action' }).getByRole('radio').first().click()
  await page.getByRole('button', { name: 'Commit to this' }).click()
  expect(await phase(page)).toBe('revelation')

  // the tour through the city, then the revelation and the portrait
  await expect(page.locator('.g-tour')).toBeVisible()
  await page.waitForTimeout(1500)
  console.log('STEP 13-tour'); await shot(page, '13-tour')
  await page.getByRole('button', { name: 'Skip' }).click()
  await expect(page.getByRole('heading', { name: 'What lay behind the Edict' })).toBeVisible()
  await page.getByRole('button', { name: 'The Civilization You Created' }).click()
  await expect(page.getByText('You have decided who judges the judge')).toBeVisible()
  console.log('STEP 14-portrait'); await shot(page, '14-portrait')
  expect(errors).toEqual([])
  void closed
})

test('demonstration drops the player into the citizen’s street', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => localStorage.clear())
  await page.goto('/')
  await page.getByRole('button', { name: 'Demonstration' }).click()
  await page.locator('.g-demo').first().click()
  await expect(page.getByText('No longer available to you').first()).toBeVisible({ timeout: 10000 })
})

test('the laboratory holds the facts constant and compares two cities', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Laboratory' }).click()
  await expect(page.getByRole('heading', { name: 'The Laboratory' })).toBeVisible()
  await expect(page.locator('.g-lab-col')).toHaveCount(2)
})
