const { test, expect } = require('./helpers')
const path = require('path')
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-26-pw4')
const R = (k, v) => console.log('R', k, JSON.stringify(v))
const shot = (p, n) => p.screenshot({ path: path.join(OUT, n + '.png') })
test.use({ viewport: { width: 1440, height: 900 } })
test.setTimeout(170000)
const go = async (p, u, ms = 3500) => { await p.goto(u, { waitUntil: 'load' }); await p.waitForTimeout(ms) }
const PID = '01a2aecf-e23d-7bc1-a3f9-2f471c9c61b2'

test('task estimate in panel', async ({ page }) => {
  await go(page, `/projects/${PID}/work`, 2500)
  await page.getByText('PW test 2026-12-26 wlgaps b week 3').first().click({ timeout: 30000 }); await page.waitForTimeout(2500); await shot(page, 'j-task')
  const t = await page.locator('body').innerText(); R('est', { has: t.match(/(Estimate|Points|pts?)[^\n]*/gi)?.slice(0, 4) })
})

test('collapsed rail pinned tiles', async ({ page }) => {
  await go(page, '/projects', 1500)
  const pins = page.getByRole('button', { name: /^Pin PW test 2026-12-26/ })
  await pins.first().waitFor({ state: 'attached', timeout: 45000 })
  const names = []
  for (let i = 0; i < 2; i++) { const b = pins.first(); names.push(await b.getAttribute('aria-label')); await b.click({ force: true }); await page.waitForTimeout(1200) }
  await page.getByRole('button', { name: 'Collapse sidebar' }).click(); await page.waitForTimeout(900); await shot(page, 'j-rail-pinned')
  R('rail-tiles', await page.evaluate(() => [...document.querySelectorAll('aside a, aside button, nav a')].filter((e) => e.getBoundingClientRect().width < 80 && /PW test|note/i.test(e.getAttribute('aria-label') || e.textContent)).map((e) => ({ l: (e.getAttribute('aria-label') || e.textContent).slice(0, 30), bg: [e, ...e.querySelectorAll('*')].map((x) => getComputedStyle(x).backgroundColor).filter((c) => c !== 'rgba(0, 0, 0, 0)').slice(0, 2) }))))
  await page.getByRole('button', { name: /Expand/ }).first().click(); await page.waitForTimeout(700)
  for (const n of names) await page.getByRole('button', { name: n.replace('Pin', 'Unpin') }).first().click({ force: true }).catch(() => {}); await page.waitForTimeout(800)
  R('unpinned-left', await page.getByRole('button', { name: /^Unpin PW test 2026-12-26/ }).count())
})
