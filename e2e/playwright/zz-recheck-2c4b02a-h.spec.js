const { test, expect } = require('./helpers')
const path = require('path')
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-26-pw4')
const R = (k, v) => console.log('R', k, JSON.stringify(v))
const shot = (p, n) => p.screenshot({ path: path.join(OUT, n + '.png') })
test.use({ viewport: { width: 1440, height: 900 } })
test.setTimeout(170000)
const go = async (p, u, ms = 3500) => { await p.goto(u, { waitUntil: 'load' }); await p.waitForTimeout(ms) }
const PID = '01a2aecf-e23d-7bc1-a3f9-2f471c9c61b2'
const TITLE = 'PW test 2026-12-26 points'

test('points task on board', async ({ page }) => {
  await go(page, `/projects/${PID}/work`, 2500)
  await page.getByRole('button', { name: 'New task' }).first().click({ timeout: 30000 }); await page.waitForTimeout(1500); await shot(page, 'h-new-task')
  R('fields', await page.evaluate(() => [...document.querySelectorAll('[role=dialog] input,[role=dialog] button,[role=dialog] textarea,[role=dialog] [contenteditable]')].map((e) => e.tagName + '|' + (e.getAttribute('aria-label') || e.placeholder || e.textContent).trim().slice(0, 25))))
})
