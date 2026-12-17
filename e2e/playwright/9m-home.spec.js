// Home edits at aad3362: typed milestone date, milestone count link, scope Rename/Delete/Undo, key result link. Uses only "PW ..." data.
const { test, expect, go, shared } = require('./helpers')
const fs = require('fs')
const note = (s) => fs.appendFileSync(process.env.TEMP + '/circleai-pw/findings.txt', `## 9m ${s}\n`)
const home = () => `/projects/${shared().project}/home`
const stamp = Date.now().toString().slice(-6)
const MS = 'PW m typed'

test('milestone: typed date "fri" shows a hint, Enter saves', async ({ page }) => {
  test.setTimeout(300000)
  test.info().annotations.push({ type: 'expects-failed-requests' }) // a 409 shows when the milestone from an earlier run is not loaded yet
  await go(page, home())
  await page.waitForTimeout(4000)
  if (!(await page.getByText(MS).count())) {
    const addBtn = page.getByRole('button', { name: 'Add milestone' }).first()
    if (await addBtn.count()) await addBtn.click()
    await page.getByRole('textbox', { name: 'Add milestone' }).fill(MS)
    await page.keyboard.press('Enter')
    await expect(page.getByText(MS).first()).toBeVisible({ timeout: 30000 })
  }
  // the name opens a rename box, so click the date text in the same row
  const mrow = page.getByText(MS, { exact: true }).first().locator("xpath=ancestor::*[.//button and contains(., ' of ')][1]")
  await mrow.getByText(/^(No date|\w{3} \d{1,2} \w{3})$/).first().click()
  const words = page.getByRole('textbox', { name: 'New date' })
  await expect(words).toBeVisible({ timeout: 20000 })
  await words.fill('fri')
  const hint = page.getByRole('status').filter({ hasText: /Friday|Fri/ }).first()
  await expect(hint).toBeVisible({ timeout: 5000 })
  note(`hint "${(await hint.innerText()).trim()}"`)
  await page.keyboard.press('Enter')
  await expect(page.getByText(/Fri(day)?,? /).first()).toBeVisible({ timeout: 20000 })
  await page.reload()
  await page.getByText(MS).first().waitFor({ timeout: 60000 })
  await page.getByText(MS).first().click()
  await expect(page.getByText(/Fri(day)?,? /).first()).toBeVisible({ timeout: 20000 })
})

test('milestone count link opens Work with the milestone chip', async ({ page }) => {
  test.setTimeout(300000)
  await go(page, home())
  await page.waitForTimeout(4000)
  const link = page.locator('a[href*="/work?milestone="]').first()
  await expect(link).toBeVisible({ timeout: 30000 })
  await link.click()
  await expect(page).toHaveURL(/work\?milestone=/)
  await page.getByRole('table', { name: 'Work' }).waitFor({ timeout: 60000 })
  const chip = page.getByText(/Milestone: /).first()
  note(`milestone chip visible=${await chip.isVisible().catch(() => false)} url=${page.url().replace(/.*\/projects/, '')}`)
  await expect(chip).toBeVisible()
  await expect(page.getByRole('button', { name: 'Clear milestone' })).toBeVisible()
})

test('scope row: Rename, Delete and Undo', async ({ page }) => {
  test.setTimeout(300000)
  const t1 = `PW scope m ${stamp}`
  const t2 = `PW scope n ${stamp}`
  await go(page, `/projects/${shared().project}/scope`)
  const region = page.getByRole('region', { name: 'Scope' })
  await region.getByRole('button', { name: 'Add line' }).first().click()
  await region.getByRole('textbox', { name: 'Add line' }).fill(t1)
  await page.keyboard.press('Enter')
  await expect(region.getByText(t1)).toBeVisible({ timeout: 20000 })
  await region.getByRole('button', { name: `Actions for ${t1}` }).click()
  await page.getByRole('menuitem', { name: 'Rename' }).click()
  await region.getByRole('textbox', { name: `Rename ${t1}` }).fill(t2)
  await page.keyboard.press('Enter')
  await expect(region.getByText(t2)).toBeVisible({ timeout: 20000 })
  await expect(region.getByText(t1)).toHaveCount(0)
  await region.getByRole('button', { name: `Actions for ${t2}` }).click()
  await page.getByRole('menuitem', { name: 'Delete' }).click()
  await expect(region.getByText(t2)).toHaveCount(0, { timeout: 20000 })
  await page.getByRole('button', { name: 'Undo' }).first().click()
  await expect(region.getByText(t2)).toBeVisible({ timeout: 20000 })
  await region.getByRole('button', { name: `Actions for ${t2}` }).click()
  await page.getByRole('menuitem', { name: 'Delete' }).click()
  await expect(region.getByText(t2)).toHaveCount(0, { timeout: 20000 })
  await expect(page.getByText('Not found')).toHaveCount(0) // the second Delete must use the restored line's new id
})

test('key result link focuses the field', async ({ page }) => {
  test.setTimeout(300000)
  await go(page, home())
  await page.waitForTimeout(4000)
  const link = page.getByRole('link', { name: /key results? (needs?|need) a? ?check-in/ }).first()
  const have = await link.isVisible({ timeout: 10000 }).catch(() => false)
  note(`key result link visible=${have}`)
  test.skip(!have, 'no key result needs a check-in on this project')
  await link.click()
  await page.waitForTimeout(3000)
  const active = await page.evaluate(() => { const a = document.activeElement; return a ? `${a.tagName}[${a.getAttribute('aria-label') || a.getAttribute('name') || ''}]` : null })
  note(`key result focus=${active} url=${page.url().replace(/.*\/objectives/, '')}`)
  expect(active).toMatch(/^INPUT/)
})

test('milestone: Delete, Undo, Delete again has no Not found', async ({ page }) => {
  test.setTimeout(300000)
  const name = `PW m undo ${Date.now().toString().slice(-6)}`
  await go(page, home())
  await page.waitForTimeout(4000)
  await page.getByRole('textbox', { name: 'Add milestone' }).fill(name)
  await page.keyboard.press('Enter')
  await expect(page.getByText(name).first()).toBeVisible({ timeout: 30000 })
  for (let i = 0; i < 2; i++) {
    await page.getByRole('button', { name: `Actions for ${name}` }).click()
    await page.getByRole('menuitem', { name: 'Delete' }).click()
    await expect(page.getByText(name)).toHaveCount(0, { timeout: 20000 })
    if (i === 0) {
      await page.getByRole('button', { name: 'Undo' }).first().click()
      await expect(page.getByText(name).first()).toBeVisible({ timeout: 20000 })
    }
  }
  await expect(page.getByText('Not found')).toHaveCount(0)
})
