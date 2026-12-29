// Recheck of what was built since 7146d62, run on the Pi at 2c4b02a. Read only.
const { test, expect } = require('./helpers')
const path = require('path')
const OUT = path.resolve(__dirname, '../../docs/build/shots-pi/2026-12-26-pw4')
const R = (k, v) => console.log('R', k, JSON.stringify(v))
const shot = (p, n) => p.screenshot({ path: path.join(OUT, n + '.png') })
test.use({ viewport: { width: 1440, height: 900 } })
const go = async (p, u, ms = 3500) => { await p.goto(u, { waitUntil: 'load' }); await p.waitForTimeout(ms) }
const focusInfo = (p) => p.evaluate(() => { const a = document.activeElement; return a.tagName + ':' + (a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 40) })

test('rail collapse, expand, projects link', async ({ page }) => {
  await go(page, '/inbox')
  await page.getByRole('button', { name: 'Collapse sidebar' }).click(); await page.waitForTimeout(700)
  await shot(page, 'rail-collapsed')
  const exp = await page.getByRole('button', { name: /Expand/ }).count()
  const proj = await page.locator('aside a[href="/projects"], nav a[href="/projects"]').first().isVisible().catch(() => false)
  const badges = await page.evaluate(() => [...document.querySelectorAll('aside a[href="/inbox"], aside a[href="/my-tasks"], nav a[href="/inbox"], nav a[href="/my-tasks"]')].map(a => a.getAttribute('href') + '=' + a.textContent.trim()))
  R('rail', { exp, proj, badges })
  expect.soft(exp, 'Expand button').toBeGreaterThan(0); expect.soft(proj, 'Projects link in rail').toBe(true)
  await page.getByRole('button', { name: /Expand/ }).first().click(); await page.waitForTimeout(600)
  expect.soft(await page.getByRole('button', { name: 'Collapse sidebar' }).count(), 'expanded again').toBeGreaterThan(0)
})

test('no 0 flash on My tasks badge', async ({ page }) => {
  const seen = new Set()
  await page.goto('/inbox', { waitUntil: 'commit' })
  for (let i = 0; i < 100; i++) { const t = await page.locator('a[href="/my-tasks"]').first().textContent({ timeout: 100 }).catch(() => null); if (t) seen.add(t.trim()); await page.waitForTimeout(50) }
  R('badge-texts', [...seen])
  expect.soft([...seen].some((s) => /^My tasks\s*0$/.test(s)), 'a "0" badge showed').toBe(false)
})

test('projects headline', async ({ page }) => {
  await go(page, '/projects', 8000); await shot(page, 'projects-headline')
  const t = await page.locator('main').innerText()
  const head = /([\d,]+) projects\b/.exec(t), showing = /Showing (\d+) of ([\d,]+)/.exec(t)
  R('headline', { head: head && head[1], showing: showing && showing.slice(1) })
  expect.soft(head && head[1], 'headline total').toBe(showing && showing[2])
})

test('workload headers, singular, panel focus, chip contrast', async ({ page }) => {
  await go(page, '/workload', 6000); await shot(page, 'workload')
  const t = await page.locator('main').innerText()
  R('wl-headers', { featuresDone: /Features done/.test(t), trend: /Trend/.test(t), pts1: t.match(/\b1 pts\b/g), onePt: /\b1 pt\b/.test(t) })
  expect.soft(/Features done/.test(t) && /Trend/.test(t), 'Features done and Trend headers').toBe(true)
  expect.soft(/\b1 pts\b/.test(t), 'plural "1 pts"').toBe(false)
  const chips = await page.evaluate(() => {
    const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }); return .2126 * r + .7152 * g + .0722 * b }
    const rgb = (s) => (s.match(/[\d.]+/g) || []).map(Number)
    const bg = (e) => { while (e) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.length >= 3 && (c[3] === undefined || c[3] > .5)) return c.slice(0, 3); e = e.parentElement } return [255, 255, 255] }
    return [...document.querySelectorAll('main *')].filter((e) => e.children.length === 0 && /^Over by/.test(e.textContent.trim())).slice(0, 6).map((e) => {
      const f = rgb(getComputedStyle(e).color).slice(0, 3), b = bg(e), l1 = lum(f), l2 = lum(b)
      return +(((Math.max(l1, l2) + .05) / (Math.min(l1, l2) + .05))).toFixed(2) })
  })
  R('chip-contrast', chips); expect.soft(chips.length > 0 && Math.min(...chips) >= 4.5, 'Over by contrast >= 4.5').toBe(true)
  const name = page.getByRole('button', { name: 'Role Member One', exact: true }).first()
  await name.click(); await page.waitForTimeout(900); await shot(page, 'workload-member-panel')
  const open = await page.getByRole('button', { name: /Close panel|Close/ }).count()
  await page.keyboard.press('Escape'); await page.waitForTimeout(700)
  const f = await focusInfo(page)
  R('wl-esc', { open, focus: f }); expect.soft(f, 'focus back on member name').toContain('Role Member One')
})
