// Second pass of the /workload UX review: loading and slow states, and the Ask for help dialog. No data is written.
// Run: sh e2e/playwright/run.sh zz-workload-ux2
const fs = require('fs')
const path = require('path')
const { test, signInAs } = require('./helpers')

test.describe.configure({ mode: 'serial' })
test.setTimeout(1_800_000)
const BASE = 'http://localhost:5275'
const shots = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-26-wl-review')
fs.mkdirSync(shots, { recursive: true })
const T = (ms) => new Promise((r) => setTimeout(r, ms))
const out = {}

for (const [W, H, touch] of [[1440, 900, false], [390, 844, true]]) {
  test(`loading and slow at ${W}`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, isMobile: touch, hasTouch: touch, storageState: { cookies: [], origins: [] } })
    const page = await ctx.newPage(); page.setDefaultTimeout(30_000)
    await signInAs(page, 'owner'); await T(3000)
    await page.route((u) => /\/workload(\?|$)/.test(u.pathname + u.search), async (route) => {
      const t = route.request().resourceType(); if (t !== 'fetch' && t !== 'xhr') return route.continue()
      await T(16_000); await route.continue()
    })
    await page.goto(BASE + '/workload?range=month', { waitUntil: 'commit' })
    await page.getByRole('heading', { level: 1 }).first().waitFor({ timeout: 90_000 }).catch(() => {})
    await T(1500); await page.screenshot({ path: path.join(shots, `wl-${W}-loading-1s.png`) })
    out[`${W}-loading`] = await page.evaluate(() => ({ h1: document.querySelector('h1')?.innerText, text: document.body.innerText.slice(0, 400) }))
    await page.getByText('This is taking longer than usual').first().waitFor({ timeout: 40_000 }).catch(() => {})
    await T(500); await page.screenshot({ path: path.join(shots, `wl-${W}-loading-slow.png`) })
    out[`${W}-slow`] = await page.evaluate(() => document.body.innerText.includes('taking longer'))
    await ctx.close()
    fs.writeFileSync(path.join(shots, 'wl-review2.json'), JSON.stringify(out, null, 1))
  })

  test(`ask for help at ${W}`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: W, height: H }, isMobile: touch, hasTouch: touch, storageState: { cookies: [], origins: [] } })
    const page = await ctx.newPage(); page.setDefaultTimeout(30_000)
    await signInAs(page, 'member1'); await T(3000)
    await page.goto(BASE + '/tasks?view=mine', { waitUntil: 'commit' })
    await page.getByText('Your load').first().waitFor({ timeout: 120_000 }).catch(() => {})
    await T(1000); await page.screenshot({ path: path.join(shots, `wl-${W}-my-load.png`) })
    out[`${W}-myload`] = await page.evaluate(() => { const s = document.querySelector('section[aria-label="Your load"]'); if (!s) return null; const r = s.getBoundingClientRect(); return { h: Math.round(r.height), w: Math.round(r.width), text: s.innerText.replace(/\s+/g, ' ') } })
    await page.getByRole('button', { name: 'Ask for help' }).first().click()
    await page.getByRole('dialog').first().locator('label').first().waitFor({ timeout: 60_000 }).catch(() => {})
    await T(1500); await page.screenshot({ path: path.join(shots, `wl-${W}-ask-dialog.png`) })
    out[`${W}-ask`] = await page.evaluate(() => { const d = document.querySelector('[role=dialog]'); if (!d) return null; const r = d.getBoundingClientRect(); const rows = [...d.querySelectorAll('label')].slice(0, 3).map((e) => Math.round(e.getBoundingClientRect().height)); return { w: Math.round(r.width), h: Math.round(r.height), rows, sw: d.scrollWidth, cw: d.clientWidth, rect: [...d.querySelectorAll('button,input,textarea,[role=combobox]')].map((e) => ({ n: (e.getAttribute('aria-label') || e.innerText || '').slice(0, 24), h: Math.round(e.getBoundingClientRect().height), w: Math.round(e.getBoundingClientRect().width) })).slice(0, 12) } })
    await page.keyboard.press('Escape')
    await ctx.close()
    fs.writeFileSync(path.join(shots, 'wl-review2.json'), JSON.stringify(out, null, 1))
  })
}

test('dialogs at 390', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, storageState: { cookies: [], origins: [] } })
  const page = await ctx.newPage(); page.setDefaultTimeout(30_000)
  await signInAs(page, 'owner'); await T(3000)
  await page.goto(BASE + '/workload', { waitUntil: 'commit' })
  await page.locator('ul[aria-label="Team load"] li').first().waitFor({ timeout: 120_000 }).catch(() => {})
  await T(1000)
  // scrolled card list, to see the bar and the stats
  await page.locator('ul[aria-label="Team load"] li').first().scrollIntoViewIfNeeded().catch(() => {})
  await T(500); await page.screenshot({ path: path.join(shots, 'wl-390-cards.png') })
  out['390-bar'] = await page.evaluate(() => { const li = document.querySelector('ul[aria-label="Team load"] li'); const d = [...li.querySelectorAll('div[aria-hidden="true"]')].map((e) => { const r = e.getBoundingClientRect(); return { c: e.className.slice(0, 50), w: Math.round(r.width), h: Math.round(r.height) } }); const r = li.getBoundingClientRect(); return { li: Math.round(r.height), d } })
  await page.getByRole('button', { name: /Set capacity/ }).first().click(); await T(2500); await page.screenshot({ path: path.join(shots, 'wl-390-capacity.png') })
  await page.keyboard.press('Escape'); await T(800)
  await page.getByRole('button', { name: /^Rebalance/ }).first().click()
  await page.getByRole('dialog').locator('li, p.text-muted-foreground').first().waitFor({ timeout: 60_000 }).catch(() => {})
  await T(1500); await page.screenshot({ path: path.join(shots, 'wl-390-rebalance.png') })
  out['390-tabs'] = await page.evaluate(() => { const n = [...document.querySelectorAll('nav a, [role=tablist] a')].slice(0, 12).map((e) => { const r = e.getBoundingClientRect(); return { n: e.innerText.trim(), x: Math.round(r.x), w: Math.round(r.width) } }); return n })
  await ctx.close()
  fs.writeFileSync(path.join(shots, 'wl-review2.json'), JSON.stringify(out, null, 1))
})
