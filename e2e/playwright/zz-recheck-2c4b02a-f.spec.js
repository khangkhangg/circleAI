const { test, expect } = require('./helpers')
const path = require('path'), os = require('os')
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-26-pw4')
const R = (k, v) => console.log('R', k, JSON.stringify(v))
const shot = (p, n) => p.screenshot({ path: path.join(OUT, n + '.png') })
test.use({ viewport: { width: 1440, height: 900 } })
test.setTimeout(170000)
const go = async (p, u, ms = 3500) => { await p.goto(u, { waitUntil: 'load' }); await p.waitForTimeout(ms) }
const foc = (p) => p.evaluate(() => { const a = document.activeElement; return a.tagName + ':' + (a.textContent || '').trim().slice(0, 40) })
const PID = '01a27d96-efa7-77c6-ac49-232ec9338b76'
let taskId = null

test('task panel from Work list: Esc focus and 390 crumb', async ({ page, browser }) => {
  await go(page, `/projects/${PID}/work`, 2000)
  const row = page.locator('main [role=row] button, main [role=row] a').filter({ hasText: /PW sim/ }).first(); await row.waitFor({ timeout: 45000 })
  await row.click(); await page.waitForTimeout(2500); await shot(page, 'f-task-panel-work')
  taskId = new URL(page.url()).searchParams.get('task'); R('url', page.url())
  const n = () => page.getByRole('button', { name: 'Close panel' }).count()
  const o = await n(); await page.keyboard.press('Escape'); await page.waitForTimeout(900)
  const f = await foc(page); R('task-esc', { opened: o, after: await n(), focus: f })
  expect.soft(o).toBeGreaterThan(0); expect.soft(await n()).toBe(0); expect.soft(f.startsWith('BODY'), 'focus ' + f).toBe(false)
  if (taskId) {
    const c = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, storageState: path.join(os.tmpdir(), 'circleai-pw', 'state.json') })
    const p = await c.newPage(); await go(p, `/projects/${PID}/work?task=${taskId}`, 6000); await shot(p, 'f-phone-task-crumb')
    const cr = await p.evaluate(() => [...document.querySelectorAll('nav, ol')].filter((n) => /\//.test(n.innerText) || n.getAttribute('aria-label')).slice(0, 3).map((n) => ({ l: n.getAttribute('aria-label'), h: Math.round(n.getBoundingClientRect().height), t: n.innerText.replace(/\s+/g, ' ').slice(0, 80) })))
    R('crumb', cr); await c.close()
  }
})

test('delivery headers across members', async ({ page }) => {
  await go(page, '/workload', 500)
  await page.getByRole('button', { name: 'Role Member One', exact: true }).first().waitFor({ timeout: 45000 })
  for (const name of ['Maya Okafor', 'Role Admin', 'Role Member Two', 'Role Member One']) {
    await page.getByRole('button', { name: name, exact: true }).first().click(); await page.waitForTimeout(800)
    await page.getByRole('tab', { name: 'Delivery' }).click(); await page.getByText('Features done').first().waitFor({ timeout: 12000 }).catch(() => {})
    await page.waitForTimeout(800); const t = await page.locator('body').innerText()
    R('delivery-' + name, { fd: /Features done/.test(t), trend: /Trend/.test(t), none: /No features done/.test(t) }); await shot(page, 'f-delivery-' + name.replace(/ /g, ''))
    await page.keyboard.press('Escape'); await page.waitForTimeout(700)
  }
})

test('ticket panel', async ({ page }) => {
  await go(page, '/inbox?tab=tickets', 4000); await shot(page, 'f-tickets')
  R('rows', await page.evaluate(() => [...document.querySelectorAll('main [role=row], main li, main button')].slice(0, 12).map((e) => e.tagName + '|' + (e.getAttribute('role') || '') + '|' + e.textContent.trim().slice(0, 30))))
})
test('objective panel', async ({ page }) => {
  await go(page, '/objectives', 4000)
  R('obj-rows', await page.evaluate(() => [...document.querySelectorAll('main [role=button], main [role=row], main button')].slice(0, 12).map((e) => e.tagName + '|' + (e.getAttribute('role') || '') + '|' + (e.getAttribute('aria-label') || '') + '|' + e.textContent.trim().slice(0, 30))))
})
