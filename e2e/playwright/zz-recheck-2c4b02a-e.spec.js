const { test, expect } = require('./helpers')
const path = require('path'), os = require('os')
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-26-pw4')
const R = (k, v) => console.log('R', k, JSON.stringify(v))
const shot = (p, n) => p.screenshot({ path: path.join(OUT, n + '.png') })
test.use({ viewport: { width: 1440, height: 900 } })
test.setTimeout(170000)
const go = async (p, u, ms = 3500) => { await p.goto(u, { waitUntil: 'load' }); await p.waitForTimeout(ms) }

test('task panel Esc focus and crumb', async ({ page, browser }) => {
  await go(page, '/my-tasks', 2000)
  const row = page.locator('main [role=row] button').filter({ hasText: /PW sim/ }).first(); await row.waitFor({ timeout: 45000 })
  await row.focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(1800); await shot(page, 'task-panel-open')
  R('panel-links', await page.evaluate(() => [...document.querySelectorAll('a,button')].filter((e) => /full page|Open/i.test((e.getAttribute('aria-label') || e.textContent))).map((e) => (e.getAttribute('aria-label') || e.textContent).trim().slice(0, 30) + '>' + (e.getAttribute('href') || '')).slice(0, 6)))
  const href = await page.evaluate(() => [...document.querySelectorAll('a')].map((a) => a.getAttribute('href')).find((h) => /\/tasks?\//.test(h || '') || /task=/.test(h || '')) || null)
  R('task-href', href)
  await page.keyboard.press('Escape'); await page.waitForTimeout(900)
  const f = await page.evaluate(() => { const a = document.activeElement; return a.tagName + ':' + (a.textContent || '').trim().slice(0, 40) })
  R('task-esc-focus', f); expect.soft(f.startsWith('BODY'), 'focus fell to body').toBe(false)
  const tmp = path.join(os.tmpdir(), 'circleai-pw')
  const c = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, storageState: path.join(tmp, 'state.json') })
  const p = await c.newPage()
  if (href) { await go(p, href, 5000); await shot(p, 'phone-task-page')
    R('crumb', await p.evaluate(() => { const n = document.querySelector('nav[aria-label*="readcrumb" i]') || document.querySelector('ol'); return n && { h: Math.round(n.getBoundingClientRect().height), scrollW: n.scrollWidth, clientW: n.clientWidth, text: n.innerText.replace(/\s+/g, ' ').slice(0, 90) } })) }
  await c.close()
})

test('board points', async ({ page }) => {
  await go(page, '/projects/01a27d96-efa7-77c6-ac49-232ec9338b76/work', 6000); await shot(page, 'project-work')
  const b = page.getByRole('tab', { name: 'Board' }).or(page.getByRole('button', { name: 'Board' })).first()
  if (await b.count()) { await b.click(); await page.waitForTimeout(3500) }
  await shot(page, 'project-board')
  const t = await page.locator('main').innerText()
  R('board-pts', { match: t.match(/\b\d+ pts?\b/g)?.slice(0, 5) || null })
  expect.soft(/\b\d+ pts?\b/.test(t), 'points on cards').toBe(true)
})
