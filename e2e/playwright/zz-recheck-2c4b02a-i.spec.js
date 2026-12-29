const { test, expect } = require('./helpers')
const path = require('path')
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-26-pw4')
const R = (k, v) => console.log('R', k, JSON.stringify(v))
const shot = (p, n) => p.screenshot({ path: path.join(OUT, n + '.png') })
test.use({ viewport: { width: 1440, height: 900 } })
test.setTimeout(170000)
const go = async (p, u, ms = 3500) => { await p.goto(u, { waitUntil: 'load' }); await p.waitForTimeout(ms) }
const PID = '01a2aecf-e23d-7bc1-a3f9-2f471c9c61b2'

test('board points', async ({ page }) => {
  await go(page, `/projects/${PID}/work`, 2500)
  await page.getByRole('button', { name: 'Board', exact: true }).click({ timeout: 30000 }); await page.waitForTimeout(3500); await shot(page, 'i-board')
  const t = await page.locator('main').innerText(); const m = t.match(/\b\d+ pts?\b/g)
  R('board-pts', m); expect.soft(!!m, 'pts on cards').toBe(true)
})

test('pinned tiles colours', async ({ page }) => {
  await go(page, '/projects', 1500)
  const pins = page.getByRole('button', { name: /^Pin PW test 2026-12-26/ })
  await pins.first().waitFor({ state: 'attached', timeout: 45000 })
  const names = []
  for (let i = 0; i < 2; i++) { const b = pins.first(); names.push(await b.getAttribute('aria-label')); await b.click({ force: true }); await page.waitForTimeout(1200) }
  R('pinned', names); await shot(page, 'i-pinned')
  const tiles = await page.evaluate(() => [...document.querySelectorAll('aside [aria-label^="Unpin"], nav [aria-label^="Unpin"]')].map((e) => { const q = e.closest('a,div,li') || e; const s = [...q.querySelectorAll('*'), q].map((x) => getComputedStyle(x).backgroundColor).filter((c) => c !== 'rgba(0, 0, 0, 0)'); return s.slice(0, 3) }))
  R('tiles', tiles)
  for (const n of names) await page.getByRole('button', { name: n.replace('Pin', 'Unpin') }).first().click({ force: true }).catch(() => {}); await page.waitForTimeout(800)
  R('unpinned-left', await page.getByRole('button', { name: /^Unpin PW test 2026-12-26/ }).count())
})

test('context tab', async ({ page }) => {
  await go(page, `/projects/${PID}/context`, 4000); await shot(page, 'i-context')
  R('ctx', (await page.locator('main').innerText()).replace(/\s+/g, ' ').slice(0, 500))
  R('ctx-btns', await page.evaluate(() => [...document.querySelectorAll('main button')].map((e) => (e.getAttribute('aria-label') || e.textContent).trim().slice(0, 30)).slice(0, 25)))
})
