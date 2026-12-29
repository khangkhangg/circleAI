const { test, expect } = require('./helpers')
const path = require('path')
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-26-pw4')
const R = (k, v) => console.log('R', k, JSON.stringify(v))
const shot = (p, n) => p.screenshot({ path: path.join(OUT, n + '.png') })
test.use({ viewport: { width: 1440, height: 900 } })
test.setTimeout(170000)
const go = async (p, u, ms = 3500) => { await p.goto(u, { waitUntil: 'load' }); await p.waitForTimeout(ms) }
const PID = '01a2aecf-e23d-7bc1-a3f9-2f471c9c61b2'

test('two pinned tiles, different names', async ({ page }) => {
  await go(page, '/projects', 1500)
  const labels = await page.evaluate(() => [...document.querySelectorAll('[aria-label^="Pin PW test 2026-12-26"]')].map((e) => e.getAttribute('aria-label')))
  const pick = [...new Set(labels)].slice(0, 2); R('pick', pick)
  for (const n of pick) { await page.getByRole('button', { name: n, exact: true }).first().click({ force: true }); await page.waitForTimeout(1200) }
  await page.getByRole('button', { name: 'Collapse sidebar' }).click(); await page.waitForTimeout(900); await shot(page, 'k-rail-pinned')
  R('tiles', await page.evaluate(() => [...document.querySelectorAll('aside a')].filter((e) => e.getBoundingClientRect().width < 80 && /PW test/.test(e.getAttribute('aria-label') || '')).map((e) => [e.getAttribute('aria-label').slice(0, 34), [e, ...e.querySelectorAll('*')].map((x) => getComputedStyle(x).backgroundColor).find((c) => c !== 'rgba(0, 0, 0, 0)')])))
  await page.getByRole('button', { name: /Expand/ }).first().click(); await page.waitForTimeout(700)
  for (const n of pick) await page.getByRole('button', { name: n.replace('Pin', 'Unpin'), exact: true }).first().click({ force: true }).catch(() => {}); await page.waitForTimeout(800)
  R('unpinned-left', await page.getByRole('button', { name: /^Unpin PW test 2026-12-26/ }).count())
})

test('context entry panel', async ({ page }) => {
  await go(page, `/projects/${PID}/context`, 3500)
  await page.getByRole('button', { name: 'Add context' }).first().click(); await page.waitForTimeout(1500); await shot(page, 'k-context-add')
  R('ctx-dialog', await page.evaluate(() => [...document.querySelectorAll('input,textarea,[contenteditable=true],[role=dialog] button,[aria-label=\"Close panel\"]')].map((e) => e.tagName + '|' + (e.getAttribute('aria-label') || e.placeholder || e.textContent).trim().slice(0, 25)).slice(0, 15)))
})
