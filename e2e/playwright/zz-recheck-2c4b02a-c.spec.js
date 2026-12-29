const { test, expect } = require('./helpers')
const path = require('path')
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-26-pw4')
const R = (k, v) => console.log('R', k, JSON.stringify(v))
const shot = (p, n) => p.screenshot({ path: path.join(OUT, n + '.png') })
test.use({ viewport: { width: 1440, height: 900 } })
const go = async (p, u, ms = 3500) => { await p.goto(u, { waitUntil: 'load' }); await p.waitForTimeout(ms) }
test.setTimeout(150000)

test('member panel delivery tab headers', async ({ page }) => {
  await go(page, '/workload', 500)
  await page.getByRole('button', { name: 'Role Member One', exact: true }).first().click({ timeout: 45000 })
  await page.waitForTimeout(1200)
  await page.getByRole('tab', { name: 'Delivery' }).or(page.getByText('Delivery', { exact: true })).first().click()
  await page.waitForTimeout(2500); await shot(page, 'workload-delivery')
  const t = await page.locator('body').innerText()
  R('delivery', { featuresDone: /Features done/.test(t), trend: /Trend/.test(t) })
  expect.soft(/Features done/.test(t) && /Trend/.test(t)).toBe(true)
})

test('project page tabs, board points, context', async ({ page }) => {
  await go(page, '/projects', 500)
  await page.locator('aside a:has-text("PW sim Hotel PMS"), nav a:has-text("PW sim Hotel PMS")').first().click({ timeout: 30000 })
  await page.waitForTimeout(4000); await shot(page, 'project-home')
  R('proj-url', page.url())
  R('proj-tabs', await page.evaluate(() => [...document.querySelectorAll('main a, main [role=tab]')].slice(0, 25).map((a) => a.textContent.trim().slice(0, 20) + '>' + (a.getAttribute('href') || ''))))
})

test('csv export and privacy', async ({ page }) => {
  await go(page, '/settings/privacy', 3000)
  await page.getByRole('button', { name: 'See all' }).click(); await page.waitForTimeout(2500); await shot(page, 'audit-log')
  R('audit-btns', await page.evaluate(() => [...document.querySelectorAll('button,a')].map((a) => (a.getAttribute('aria-label') || a.textContent).trim().slice(0, 30)).filter((t) => /csv|export|download/i.test(t))))
})
