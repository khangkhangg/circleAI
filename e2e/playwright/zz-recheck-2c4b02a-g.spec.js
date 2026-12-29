const { test, expect } = require('./helpers')
const path = require('path')
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-26-pw4')
const R = (k, v) => console.log('R', k, JSON.stringify(v))
const shot = (p, n) => p.screenshot({ path: path.join(OUT, n + '.png') })
test.use({ viewport: { width: 1440, height: 900 } })
test.setTimeout(170000)
const go = async (p, u, ms = 3500) => { await p.goto(u, { waitUntil: 'load' }); await p.waitForTimeout(ms) }
const foc = (p) => p.evaluate(() => { const a = document.activeElement; return a.tagName + ':' + (a.textContent || '').trim().slice(0, 40) })
const closeN = (p) => p.getByRole('button', { name: 'Close panel' }).count()

test('delivery in Year range', async ({ page }) => {
  await go(page, '/workload', 500)
  await page.getByRole('tab', { name: 'Year' }).or(page.getByRole('button', { name: 'Year' })).first().click({ timeout: 45000 })
  await page.getByRole('button', { name: 'Maya Okafor', exact: true }).first().waitFor({ timeout: 45000 })
  for (const name of ['Maya Okafor', 'Role Member One', 'Role Admin', 'Role Member Two']) {
    await page.getByRole('button', { name, exact: true }).first().click(); await page.waitForTimeout(800)
    await page.getByRole('tab', { name: 'Delivery' }).click(); await page.getByText('Features done').first().waitFor({ timeout: 10000 }).catch(() => {})
    await page.waitForTimeout(600); const t = await page.locator('body').innerText()
    R('year-' + name, { fd: /Features done/.test(t), trend: /Trend/.test(t), none: /No features done/.test(t) }); await shot(page, 'g-delivery-year-' + name.replace(/ /g, ''))
    await page.keyboard.press('Escape'); await page.waitForTimeout(600)
  }
})

test('ticket Esc', async ({ page }) => {
  await go(page, '/inbox?tab=tickets', 2000)
  const b = page.locator('main button').filter({ hasText: /^REQ-\d+/ }).first(); await b.waitFor({ timeout: 45000 }); await b.click(); await page.waitForTimeout(2000); await shot(page, 'g-ticket-panel')
  const o = await closeN(page); await page.keyboard.press('Escape'); await page.waitForTimeout(900)
  const f = await foc(page); R('ticket-esc', { opened: o, after: await closeN(page), focus: f })
  expect.soft(o).toBeGreaterThan(0); expect.soft(await closeN(page)).toBe(0); expect.soft(f.startsWith('BODY'), f).toBe(false)
})

test('objective panel', async ({ page }) => {
  await go(page, '/objectives', 2000)
  const t = page.getByText('0 of 3 on track').first(); await t.waitFor({ timeout: 45000 }); await t.click(); await page.waitForTimeout(2000); await shot(page, 'g-objective-click')
  R('obj-after-click', { close: await closeN(page), url: page.url() })
  if (!(await closeN(page))) { await page.getByRole('button', { name: 'More for Verify test objective' }).click(); await page.waitForTimeout(600); await shot(page, 'g-objective-menu')
    R('obj-menu', await page.evaluate(() => [...document.querySelectorAll('[role=menuitem]')].map((e) => e.textContent.trim())))
    await page.getByRole('menuitem', { name: /Open|Edit|Details/ }).first().click({ timeout: 4000 }).catch(() => {}); await page.waitForTimeout(1800) }
  const o = await closeN(page); await page.keyboard.press('Escape'); await page.waitForTimeout(900)
  const f = await foc(page); R('obj-esc', { opened: o, after: await closeN(page), focus: f })
})

test('new task dialog fields', async ({ page }) => {
  await go(page, '/projects', 1000)
  await page.locator('aside a:has-text("PW test 2026-12-26 wlgaps"), nav a:has-text("PW test 2026-12-26 wlgaps")').first().click({ timeout: 45000 })
  await page.waitForTimeout(3000); R('url', page.url())
  await page.getByRole('button', { name: 'New task' }).first().click(); await page.waitForTimeout(1500); await shot(page, 'g-new-task')
  R('fields', await page.evaluate(() => [...document.querySelectorAll('[role=dialog] input,[role=dialog] button,[role=dialog] textarea')].map((e) => (e.getAttribute('aria-label') || e.placeholder || e.textContent).trim().slice(0, 25))))
})
